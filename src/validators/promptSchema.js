const { z } = require('zod');

const promptSchema = z.object({
    title: z.string().min(1, 'Title is required').max(100, 'Title must be 100 characters or less'),
    body: z.string().min(1, 'Body is required'),
    type: z.enum(['prompt', 'context']).default('prompt'),
    format: z.enum(['txt', 'md']).default('txt'),
    category_id: z.number().int().nullable().optional(),
    tags: z.array(z.string()).optional().default([]),
    is_favourite: z.union([z.boolean(), z.number()]).transform(val => val ? 1 : 0).optional().default(0),
    label: z.string().optional() // Optional label for the version history on save
});

module.exports = { promptSchema };
