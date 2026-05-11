const { z } = require('zod');

const categorySchema = z.object({
    name: z.string().min(1, 'Name is required').max(50, 'Name must be 50 characters or less'),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code').optional().default('#3B82F6')
});

module.exports = { categorySchema };
