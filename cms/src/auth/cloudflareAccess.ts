import { createRemoteJWKSet, type JWTVerifyGetKey, jwtVerify } from 'jose';
import type { AuthStrategy, Payload } from 'payload';

/**
 * Signs users in with the JWT Cloudflare Access adds to every request it lets through
 * (`Cf-Access-Jwt-Assertion` header on /admin, `CF_Authorization` cookie on everything else, such
 * as the admin UI's own /api calls). The Access policy decides who gets in; anyone holding a valid
 * JWT for this app has passed it, so their user is created on first sign-in. Without a valid JWT
 * the request is anonymous, which can only read public content.
 *
 * Locally there's no Access, so with PAYLOAD_DEV_AUTH=true (never in production) every request is
 * the dev user.
 */
export const cloudflareAccessStrategy: AuthStrategy = {
    name: 'cloudflare-access',
    authenticate: async ({ headers, payload }) => {
        const email = await authenticatedEmail(headers);
        if (!email) {
            return { user: null };
        }
        const user = await findOrCreateUser(payload, email);
        return {
            user: {
                ...user,
                collection: 'users',
                _strategy: 'cloudflare-access',
            },
        };
    },
};

/** The Access JWT from the header, or else from the CF_Authorization cookie. */
export function extractAccessToken(headers: Headers): string | undefined {
    const header = headers.get('cf-access-jwt-assertion');
    if (header) {
        return header;
    }
    const cookies = headers.get('cookie') ?? '';
    for (const part of cookies.split(';')) {
        const [name, ...value] = part.trim().split('=');
        if (name === 'CF_Authorization' && value.length > 0) {
            return value.join('=');
        }
    }
    return undefined;
}

/** Verifies an Access JWT's signature, issuer and audience, and returns its email claim. */
export async function verifyAccessToken(
    token: string,
    options: { teamDomain: string; audience: string; keys: JWTVerifyGetKey },
): Promise<string | undefined> {
    try {
        const { payload } = await jwtVerify(token, options.keys, {
            issuer: `https://${options.teamDomain}`,
            audience: options.audience,
        });
        return typeof payload.email === 'string' && payload.email
            ? payload.email.toLowerCase()
            : undefined;
    } catch {
        return undefined;
    }
}

const devUserEmail = 'dev@localhost';

async function authenticatedEmail(
    headers: Headers,
): Promise<string | undefined> {
    if (
        process.env.NODE_ENV !== 'production' &&
        process.env.PAYLOAD_DEV_AUTH === 'true'
    ) {
        return devUserEmail;
    }
    const token = extractAccessToken(headers);
    const teamDomain = process.env.CF_ACCESS_TEAM_DOMAIN;
    const audience = process.env.CF_ACCESS_AUD;
    if (!token || !teamDomain || !audience) {
        return undefined;
    }
    return verifyAccessToken(token, {
        teamDomain,
        audience,
        keys: accessKeys(teamDomain),
    });
}

let cachedKeys: { teamDomain: string; keys: JWTVerifyGetKey } | undefined;

/** Access's signing keys, fetched once per isolate (jose caches and refreshes them). */
function accessKeys(teamDomain: string): JWTVerifyGetKey {
    if (cachedKeys?.teamDomain !== teamDomain) {
        cachedKeys = {
            teamDomain,
            keys: createRemoteJWKSet(
                new URL(`https://${teamDomain}/cdn-cgi/access/certs`),
            ),
        };
    }
    return cachedKeys.keys;
}

async function findOrCreateUser(payload: Payload, email: string) {
    const existing = await payload.find({
        collection: 'users',
        where: { email: { equals: email } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
    });
    if (existing.docs[0]) {
        return existing.docs[0];
    }
    return payload.create({
        collection: 'users',
        data: { email },
        overrideAccess: true,
    });
}
