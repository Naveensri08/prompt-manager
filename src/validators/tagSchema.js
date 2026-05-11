const { z } = require('zod');

const tagSchema = z.object({
    name: z.string().min(1, 'Name is required').max(30, 'Name must be 30 characters or less').toLowerCase()
});

module.exports = { tagSchema };
