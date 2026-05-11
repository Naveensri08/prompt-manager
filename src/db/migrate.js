const db = require('./index');
const fs = require('fs');
const path = require('path');

function migrate() {
    console.log('Running database migrations...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    
    // Execute schema
    db.exec(schemaSql);
    console.log('Migrations completed successfully.');
}

if (require.main === module) {
    migrate();
}

module.exports = migrate;
