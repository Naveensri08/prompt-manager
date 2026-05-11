const db = require('../db');

exports.getAllTags = (req, res) => {
    const tags = db.prepare(`
        SELECT t.id, t.name, COUNT(pt.prompt_id) as usage_count
        FROM tags t
        LEFT JOIN prompt_tags pt ON t.id = pt.tag_id
        GROUP BY t.id
        ORDER BY usage_count DESC, t.name ASC
    `).all();
    
    res.json(tags);
};
