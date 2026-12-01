import type { GlobalConfig } from 'payload';

import { anyone, authenticated } from '../access';

export const SiteSettings: GlobalConfig = {
    slug: 'site-settings',
    access: { read: anyone, update: authenticated },
    fields: [
        {
            name: 'startOfCareer',
            type: 'date',
            required: true,
            admin: {
                description: "Used for 'years of experience' on the site",
            },
        },
    ],
};
