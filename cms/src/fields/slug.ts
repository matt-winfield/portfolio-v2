import type { TextField } from 'payload';

/** URL slug: unique, indexed, lowercase letters, digits and dashes. */
export function slugField(): TextField {
    return {
        name: 'slug',
        type: 'text',
        required: true,
        unique: true,
        index: true,
        admin: { position: 'sidebar', description: 'Used in the URL' },
        validate: (value: string | null | undefined) =>
            !value ||
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ||
            'Use lowercase letters, numbers and dashes',
    };
}
