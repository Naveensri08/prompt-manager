const auth = (req, res, next) => {
    // Skip auth for health check
    if (req.path === '/health') {
        return next();
    }

    const apiKey = req.header('X-API-Key');
    const validApiKey = process.env.API_KEY || 'default_secret_key';

    if (!apiKey || apiKey !== validApiKey) {
        return res.status(401).json({ error: 'Unauthorized. Invalid or missing X-API-Key header.' });
    }

    next();
};

module.exports = auth;
