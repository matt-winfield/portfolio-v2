import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';

export const Qualifications: CollectionConfig = {
    slug: 'qualifications',
    admin: {
        useAsTitle: 'title',
        defaultColumns: ['title', 'institution', 'grade', 'order'],
    },
    defaultSort: 'order',
    access: publicContent,
    fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'institution', type: 'text', required: true },
        { name: 'grade', type: 'text', required: true },
        {
            name: 'order',
            type: 'number',
            required: true,
            defaultValue: 0,
            index: true,
        },
    ],
};
