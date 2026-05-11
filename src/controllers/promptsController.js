const db = require('../db');

exports.getAllPrompts = (req, res) => {
    const { type, sort, category, favourite } = req.query;
    
    let query = `
        SELECT p.*, c.name as category_name, c.color as category_color,
        (SELECT GROUP_CONCAT(t.name) FROM prompt_tags pt JOIN tags t ON pt.tag_id = t.id WHERE pt.prompt_id = p.id) as tags
        FROM prompts p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE 1=1
    `;
    const params = [];

    if (type && (type === 'prompt' || type === 'context')) {
        query += ` AND p.type = ?`;
        params.push(type);
    }
    
    if (category) {
        query += ` AND p.category_id = ?`;
        params.push(category);
    }

    if (favourite === 'true' || favourite === '1') {
        query += ` AND p.is_favourite = 1`;
    }

    // Sorting
    if (sort === 'usage') {
        query += ` ORDER BY p.usage_count DESC, p.updated_at DESC`;
    } else if (sort === 'alpha') {
        query += ` ORDER BY p.title ASC`;
    } else {
        query += ` ORDER BY p.updated_at DESC`; // Default newest first
    }

    const prompts = db.prepare(query).all(...params);
    
    // Parse tags string into array
    prompts.forEach(p => {
        p.tags = p.tags ? p.tags.split(',') : [];
    });
    
    res.json(prompts);
};

exports.getPrompt = (req, res) => {
    const { id } = req.params;
    const prompt = db.prepare(`
        SELECT p.*, c.name as category_name, c.color as category_color
        FROM prompts p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = ?
    `).get(id);

    if (!prompt) return res.status(404).json({ error: 'Not found' });

    prompt.tags = db.prepare(`
        SELECT t.name FROM tags t
        JOIN prompt_tags pt ON t.id = pt.tag_id
        WHERE pt.prompt_id = ?
    `).all(id).map(t => t.name);

    res.json(prompt);
};

exports.createPrompt = (req, res) => {
    const { title, body, type, format, category_id, tags, is_favourite } = req.body;
    
    const char_count = body.length;
    const has_variables = /{{.+?}}/.test(body) ? 1 : 0;

    const info = db.transaction(() => {
        const stmt = db.prepare(`
            INSERT INTO prompts (title, body, type, format, category_id, is_favourite, char_count, has_variables)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const res = stmt.run(title, body, type, format, category_id, is_favourite || 0, char_count, has_variables);
        const promptId = res.lastInsertRowid;

        // Tags
        if (tags && tags.length > 0) {
            handleTags(promptId, tags);
        }

        // Audit log
        db.prepare('INSERT INTO audit_log (prompt_id, action, meta) VALUES (?, ?, ?)').run(promptId, 'created', JSON.stringify({ title }));
        
        return promptId;
    })();

    const prompt = db.prepare('SELECT * FROM prompts WHERE id = ?').get(info);
    res.status(201).json(prompt);
};

exports.updatePrompt = (req, res) => {
    const { id } = req.params;
    const { title, body, type, format, category_id, tags, is_favourite, label } = req.body;
    
    const char_count = body.length;
    const has_variables = /{{.+?}}/.test(body) ? 1 : 0;

    const existing = db.prepare('SELECT body, is_favourite FROM prompts WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Not found' });

    db.transaction(() => {
        // Save version if body changed
        if (existing.body !== body) {
            db.prepare('INSERT INTO versions (prompt_id, body, label) VALUES (?, ?, ?)').run(id, existing.body, label || null);
        }

        const stmt = db.prepare(`
            UPDATE prompts SET title = ?, body = ?, type = ?, format = ?, category_id = ?, is_favourite = ?, char_count = ?, has_variables = ?
            WHERE id = ?
        `);
        const finalFav = is_favourite !== undefined ? is_favourite : existing.is_favourite;
        stmt.run(title, body, type, format, category_id, finalFav, char_count, has_variables, id);

        // Update tags
        db.prepare('DELETE FROM prompt_tags WHERE prompt_id = ?').run(id);
        if (tags && tags.length > 0) {
            handleTags(id, tags);
        }

        // Audit log
        db.prepare('INSERT INTO audit_log (prompt_id, action, meta) VALUES (?, ?, ?)').run(id, 'updated', JSON.stringify({ title }));
    })();

    const prompt = db.prepare('SELECT * FROM prompts WHERE id = ?').get(id);
    res.json(prompt);
};

exports.deletePrompt = (req, res) => {
    const { id } = req.params;
    
    const info = db.transaction(() => {
        const title = db.prepare('SELECT title FROM prompts WHERE id = ?').get(id)?.title;
        if (!title) return 0;
        
        db.prepare('INSERT INTO audit_log (prompt_id, action, meta) VALUES (?, ?, ?)').run(null, 'deleted', JSON.stringify({ id, title }));
        return db.prepare('DELETE FROM prompts WHERE id = ?').run(id).changes;
    })();

    if (info === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
};

exports.copyPrompt = (req, res) => {
    const { id } = req.params;
    const prompt = db.prepare('SELECT body FROM prompts WHERE id = ?').get(id);
    
    if (!prompt) return res.status(404).json({ error: 'Not found' });

    db.transaction(() => {
        db.prepare('UPDATE prompts SET usage_count = usage_count + 1 WHERE id = ?').run(id);
        db.prepare('INSERT INTO audit_log (prompt_id, action) VALUES (?, ?)').run(id, 'copied');
    })();

    res.json({ body: prompt.body });
};

exports.toggleFavourite = (req, res) => {
    const { id } = req.params;
    
    const prompt = db.prepare('SELECT is_favourite FROM prompts WHERE id = ?').get(id);
    if (!prompt) return res.status(404).json({ error: 'Not found' });

    const newFav = prompt.is_favourite ? 0 : 1;
    
    db.transaction(() => {
        db.prepare('UPDATE prompts SET is_favourite = ? WHERE id = ?').run(newFav, id);
        db.prepare('INSERT INTO audit_log (prompt_id, action, meta) VALUES (?, ?, ?)').run(id, 'favourite_toggled', JSON.stringify({ is_favourite: newFav }));
    })();

    res.json({ is_favourite: newFav });
};

// Export all data
exports.exportData = (req, res) => {
    try {
        const data = {
            version: "1.0",
            exportDate: new Date().toISOString(),
            categories: db.prepare('SELECT * FROM categories').all(),
            tags: db.prepare('SELECT * FROM tags').all(),
            prompts: db.prepare('SELECT * FROM prompts').all(),
            prompt_tags: db.prepare('SELECT * FROM prompt_tags').all()
        };
        
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename=prompt-manager-export.json');
        res.send(JSON.stringify(data, null, 2));
    } catch (error) {
        res.status(500).json({ error: 'Export failed' });
    }
};

// Import data
exports.importData = (req, res) => {
    try {
        const data = req.body;
        if (!data || data.version !== "1.0") {
            return res.status(400).json({ error: 'Invalid import format' });
        }
        
        db.transaction(() => {
            // Import categories, ignore conflicts
            const insertCat = db.prepare('INSERT OR IGNORE INTO categories (id, name, color, created_at) VALUES (?, ?, ?, ?)');
            data.categories?.forEach(c => insertCat.run(c.id, c.name, c.color, c.created_at));
            
            // Import tags
            const insertTag = db.prepare('INSERT OR IGNORE INTO tags (id, name) VALUES (?, ?)');
            data.tags?.forEach(t => insertTag.run(t.id, t.name));
            
            // Import prompts
            const insertPrompt = db.prepare(`
                INSERT OR REPLACE INTO prompts (id, title, body, type, format, category_id, usage_count, is_favourite, has_variables, char_count, created_at, updated_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);
            data.prompts?.forEach(p => insertPrompt.run(p.id, p.title, p.body, p.type, p.format, p.category_id, p.usage_count, p.is_favourite, p.has_variables, p.char_count, p.created_at, p.updated_at));
            
            // Import prompt_tags
            const insertPT = db.prepare('INSERT OR IGNORE INTO prompt_tags (prompt_id, tag_id) VALUES (?, ?)');
            data.prompt_tags?.forEach(pt => insertPT.run(pt.prompt_id, pt.tag_id));
            
        })();
        
        res.json({ success: true, message: 'Import successful' });
    } catch (error) {
        res.status(500).json({ error: 'Import failed: ' + error.message });
    }
};

// Reset all data
exports.resetData = (req, res) => {
    try {
        db.transaction(() => {
            // Delete all data in order of dependency
            db.prepare('DELETE FROM audit_log').run();
            db.prepare('DELETE FROM versions').run();
            db.prepare('DELETE FROM prompt_tags').run();
            db.prepare('DELETE FROM tags').run();
            db.prepare('DELETE FROM prompts').run();
            db.prepare('DELETE FROM categories').run();
            
            // Clear FTS table explicitly if triggers don't handle total wipe
            db.prepare('DELETE FROM prompts_fts').run();
            
            // Reset autoincrement counters
            db.prepare('DELETE FROM sqlite_sequence').run();
        })();
        
        res.json({ success: true, message: 'All data has been reset' });
    } catch (error) {
        res.status(500).json({ error: 'Reset failed: ' + error.message });
    }
};

function handleTags(promptId, tags) {
    const insertTag = db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)');
    const getTagId = db.prepare('SELECT id FROM tags WHERE name = ?');
    const insertPromptTag = db.prepare('INSERT INTO prompt_tags (prompt_id, tag_id) VALUES (?, ?)');

    for (const tag of tags) {
        const tagName = tag.toLowerCase().trim();
        insertTag.run(tagName);
        const tagId = getTagId.get(tagName).id;
        insertPromptTag.run(promptId, tagId);
    }
}
