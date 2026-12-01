import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';
import { slugField } from '../fields/slug';

export const Articles: CollectionConfig = {
    slug: 'articles',
    admin: {
        useAsTitle: 'title',
        defaultColumns: ['title', 'slug', 'publishedAt'],
    },
    defaultSort: '-publishedAt',
    access: publicContent,
    fields: [
        { name: 'title', type: 'text', required: true },
        slugField(),
        { name: 'description', type: 'textarea' },
        {
            name: 'publishedAt',
            type: 'date',
            required: true,
            index: true,
            admin: {
                date: { pickerAppearance: 'dayOnly' },
                position: 'sidebar',
            },
        },
        {
            name: 'lastUpdatedAt',
            type: 'date',
            admin: {
                date: { pickerAppearance: 'dayOnly' },
                position: 'sidebar',
                description:
                    "Shown as 'Updated' when different from the published date",
            },
        },
        {
            name: 'tags',
            type: 'text',
            hasMany: true,
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
            admin: { description: 'Cover image' },
        },
        { name: 'content', type: 'richText', required: true },
    ],
};
