import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';

/**
 * Icons the site can render: the SVG file names in the site's app/icons. Keep in sync with the
 * site's iconKey → component map (app/features/content/technologyIcons.ts).
 */
export const technologyIconKeys = [
    'amazonwebservices',
    'angular',
    'csharp',
    'css3',
    'docker',
    'git',
    'githubactions',
    'googlecloud',
    'html5',
    'javascript',
    'microsoft',
    'microsoftazure',
    'mysql',
    'nextdotjs',
    'postgresql',
    'prisma',
    'pwa',
    'react',
    'redux',
    'remix',
    'sqlite',
    'styledcomponents',
    'tailwindcss',
    'typescript',
] as const;

export const Technologies: CollectionConfig = {
    slug: 'technologies',
    admin: {
        useAsTitle: 'name',
        defaultColumns: ['name', 'showOnSkillsPage', 'order'],
    },
    defaultSort: 'order',
    access: publicContent,
    fields: [
        { name: 'name', type: 'text', required: true, unique: true },
        {
            name: 'iconKeys',
            type: 'select',
            hasMany: true,
            required: true,
            admin: { description: 'Icons shown for this technology, in order' },
            options: technologyIconKeys.map((key) => ({
                label: key,
                value: key,
            })),
        },
        {
            name: 'showOnSkillsPage',
            type: 'checkbox',
            defaultValue: true,
            admin: { description: 'List this on the skills page' },
        },
        {
            name: 'order',
            type: 'number',
            required: true,
            defaultValue: 0,
            index: true,
        },
    ],
};
