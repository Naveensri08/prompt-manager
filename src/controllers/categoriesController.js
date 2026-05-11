const db = require('../db');

exports.getAllCategories = (req, res) => {
    // Get categories with prompt count
    const categories = db.prepare(`
        SELECT c.*, COUNT(p.id) as prompt_count
        FROM categories c
        LEFT JOIN prompts p ON c.id = p.category_id
        GROUP BY c.id
        ORDER BY c.name ASC
    `).all();
    res.json(categories);
};

exports.createCategory = (req, res) => {
    const { name, color } = req.body;
    const stmt = db.prepare('INSERT INTO categories (name, color) VALUES (?, ?)');
    const info = stmt.run(name, color);
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(category);
};

exports.updateCategory = (req, res) => {
    const { id } = req.params;
    const { name, color } = req.body;
    const stmt = db.prepare('UPDATE categories SET name = ?, color = ? WHERE id = ?');
    const info = stmt.run(name, color, id);
    
    if (info.changes === 0) return res.status(404).json({ error: 'Category not found' });
    
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    res.json(category);
};

exports.deleteCategory = (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM categories WHERE id = ?');
    const info = stmt.run(id);
    
    if (info.changes === 0) return res.status(404).json({ error: 'Category not found' });
    res.status(204).send();
};
