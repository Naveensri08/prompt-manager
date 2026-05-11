const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists if DB_PATH contains a dir
const dbPath = process.env.DB_PATH || path.join(__dirname, '..', '..', 'prompt-manager.db');
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Enable WAL mode for better concurrency and performance
db.pragma('journal_mode = WAL');
// Enable foreign keys
db.pragma('foreign_keys = ON');

module.exports = db;
