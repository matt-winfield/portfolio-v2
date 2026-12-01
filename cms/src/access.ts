import type { Access } from 'payload';

/** Content is public: the site reads it anonymously over REST. */
export const anyone: Access = () => true;

/** Writes need a signed-in user (GitHub through Cloudflare Access in production). */
export const authenticated: Access = ({ req }) => !!req.user;

/** Public read, signed-in write. */
export const publicContent = {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
};
