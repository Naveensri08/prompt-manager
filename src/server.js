const app = require('./app');
const migrate = require('./db/migrate');

// Initialize database schema
try {
    migrate();
} catch (err) {
    console.error('Migration failed:', err);
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Prompt Manager running on http://localhost:${PORT}`);
});
