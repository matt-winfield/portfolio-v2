import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';

export const Experience: CollectionConfig = {
    slug: 'experience',
    labels: { singular: 'Role', plural: 'Experience' },
    admin: {
        useAsTitle: 'title',
        defaultColumns: ['title', 'company', 'startDate', 'endDate'],
    },
    defaultSort: '-startDate',
    access: publicContent,
    fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'company', type: 'text', required: true },
        { name: 'startDate', type: 'date', required: true, index: true },
        {
            name: 'endDate',
            type: 'date',
            admin: { description: 'Leave empty for a current role' },
        },
    ],
};
