require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');

const auth = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const rateLimiter = require('./middleware/rateLimiter');

const app = express();

// Enable CORS
app.use(cors());

// Security and utility middlewares
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
            scriptSrcAttr: ["'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:"],
            connectSrc: ["'self'"],
        },
    },
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health check (no auth required)
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Apply rate limiter and auth to all API routes
app.use('/api', rateLimiter);
app.use('/api', auth);

// API Routes
app.use('/api/categories', require('./routes/categories'));
app.use('/api/prompts', require('./routes/prompts'));
app.use('/api/tags', require('./routes/tags'));
app.use('/api/search', require('./routes/search'));

// Export / Import endpoints
const promptsController = require('./controllers/promptsController');
app.get('/api/export', promptsController.exportData);
app.post('/api/import', promptsController.importData);
app.delete('/api/reset', promptsController.resetData);

// Serve HTML views
app.use('/partials', express.static(path.join(__dirname, '..', 'views', 'partials')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'index.html'));
});

app.get('/editor', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'editor.html'));
});

app.get('/prompt', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'prompt.html'));
});

// Error handling middleware (should be last)
app.use(errorHandler);

module.exports = app;
