const db = require('../db');

exports.getVersions = (req, res) => {
    const { id } = req.params; // prompt_id
    
    const versions = db.prepare(`
        SELECT id, prompt_id, label, created_at, length(body) as char_count
        FROM versions
        WHERE prompt_id = ?
        ORDER BY created_at DESC
    `).all(id);
    
    res.json(versions);
};

exports.restoreVersion = (req, res) => {
    const { id, vid } = req.params;
    
    const version = db.prepare('SELECT body FROM versions WHERE id = ? AND prompt_id = ?').get(vid, id);
    if (!version) return res.status(404).json({ error: 'Version not found' });

    db.transaction(() => {
        // Save current as a version before restoring
        const current = db.prepare('SELECT body FROM prompts WHERE id = ?').get(id);
        if (current && current.body !== version.body) {
            db.prepare('INSERT INTO versions (prompt_id, body, label) VALUES (?, ?, ?)').run(id, current.body, 'Auto-save before restore');
        }

        // Restore
        const char_count = version.body.length;
        const has_variables = /{{.+?}}/.test(version.body) ? 1 : 0;
        
        db.prepare('UPDATE prompts SET body = ?, char_count = ?, has_variables = ? WHERE id = ?').run(version.body, char_count, has_variables, id);
        db.prepare('INSERT INTO audit_log (prompt_id, action, meta) VALUES (?, ?, ?)').run(id, 'version_restored', JSON.stringify({ version_id: vid }));
    })();

    const updatedPrompt = db.prepare('SELECT * FROM prompts WHERE id = ?').get(id);
    res.json(updatedPrompt);
};
