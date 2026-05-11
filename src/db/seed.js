const db = require('./index');

function seed() {
    console.log('Running database seed...');
    
    const countCategories = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
    if (countCategories === 0) {
        console.log('Seeding categories...');
        const insertCategory = db.prepare('INSERT INTO categories (name, color) VALUES (?, ?)');
        const insertCategoryMany = db.transaction((categories) => {
            for (const cat of categories) {
                insertCategory.run(cat.name, cat.color);
            }
        });
        
        insertCategoryMany([
            { name: 'Coding', color: '#3B82F6' },
            { name: 'Writing', color: '#10B981' },
            { name: 'Business', color: '#F59E0B' },
            { name: 'System', color: '#6366F1' }
        ]);
        console.log('Categories seeded.');
    } else {
        console.log('Categories already seeded, skipping.');
    }

    const countPrompts = db.prepare('SELECT COUNT(*) as count FROM prompts').get().count;
    if (countPrompts === 0) {
        console.log('Seeding initial prompts...');
        const insertPrompt = db.prepare(`
            INSERT INTO prompts (title, body, type, format, category_id, has_variables, char_count) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        
        const catId = db.prepare('SELECT id FROM categories WHERE name = ?').get('Coding')?.id || 1;
        
        const body = 'Refactor the following {{language}} code to improve readability and performance:\n\n{{code}}';
        insertPrompt.run(
            'Code Refactor',
            body,
            'prompt',
            'txt',
            catId,
            1,
            body.length
        );

        const ctxBody = '# Coding Guidelines\n- Use 2 spaces for indentation\n- Prefer const over let\n- Add JSDoc comments to all functions';
        insertPrompt.run(
            'JS Style Guide',
            ctxBody,
            'context',
            'md',
            catId,
            0,
            ctxBody.length
        );
        
        console.log('Prompts seeded.');
    }

    console.log('Seed completed successfully.');
}

if (require.main === module) {
    seed();
}

module.exports = seed;
