const db = require('../db');

exports.search = (req, res) => {
    const { q } = req.query;
    if (!q) return res.json([]);

    try {
        const results = db.prepare(`
            SELECT p.id, p.title, p.type, p.format,
            snippet(prompts_fts, 1, '<b>', '</b>', '...', 10) as snippet
            FROM prompts_fts f
            JOIN prompts p ON f.rowid = p.id
            WHERE prompts_fts MATCH ?
            ORDER BY rank
            LIMIT 20
        `).all(q);

        res.json(results);
    } catch (err) {
        // Fallback for invalid FTS syntax
        res.status(400).json({ error: 'Invalid search query' });
    }
};
