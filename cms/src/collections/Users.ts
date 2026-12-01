import type { CollectionConfig } from 'payload';

import { authenticated } from '../access';
import { cloudflareAccessStrategy } from '../auth/cloudflareAccess';

/**
 * CMS users. There are no passwords: deployed, Cloudflare Access signs people in with GitHub and
 * the Access strategy creates the user on first sign-in. Local dev signs in as a dev user.
 */
export const Users: CollectionConfig = {
    slug: 'users',
    admin: { useAsTitle: 'email' },
    access: {
        read: authenticated,
        create: authenticated,
        update: authenticated,
        delete: authenticated,
    },
    auth: {
        disableLocalStrategy: true,
        strategies: [cloudflareAccessStrategy],
    },
    fields: [
        {
            name: 'email',
            type: 'email',
            required: true,
            unique: true,
            index: true,
        },
    ],
};
