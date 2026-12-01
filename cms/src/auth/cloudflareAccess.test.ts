import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { beforeAll, describe, expect, it } from 'vitest';

import { extractAccessToken, verifyAccessToken } from './cloudflareAccess';

const teamDomain = 'team.cloudflareaccess.com';
const audience = 'app-aud-tag';

describe('extractAccessToken', () => {
    it('reads the Cf-Access-Jwt-Assertion header', () => {
        const headers = new Headers({
            'cf-access-jwt-assertion': 'header.jwt',
            cookie: 'CF_Authorization=cookie.jwt',
        });
        expect(extractAccessToken(headers)).toBe('header.jwt');
    });

    it('falls back to the CF_Authorization cookie', () => {
        const headers = new Headers({
            cookie: 'other=1; CF_Authorization=a.b.c=; theme=dark',
        });
        expect(extractAccessToken(headers)).toBe('a.b.c=');
    });

    it('returns undefined when neither is present', () => {
        expect(
            extractAccessToken(new Headers({ cookie: 'theme=dark' })),
        ).toBeUndefined();
        expect(extractAccessToken(new Headers())).toBeUndefined();
    });
});

describe('verifyAccessToken', () => {
    let sign: (
        claims: Record<string, unknown>,
        options?: { issuer?: string; audience?: string },
    ) => Promise<string>;
    let keys: ReturnType<typeof createLocalJWKSet>;

    beforeAll(async () => {
        const { privateKey, publicKey } = await generateKeyPair('RS256');
        const jwk = {
            ...(await exportJWK(publicKey)),
            kid: 'test',
            alg: 'RS256',
        };
        keys = createLocalJWKSet({ keys: [jwk] });
        sign = (claims, options = {}) =>
            new SignJWT(claims)
                .setProtectedHeader({ alg: 'RS256', kid: 'test' })
                .setIssuer(options.issuer ?? `https://${teamDomain}`)
                .setAudience(options.audience ?? audience)
                .setIssuedAt()
                .setExpirationTime('1h')
                .sign(privateKey);
    });

    it('returns the lowercased email from a valid token', async () => {
        const token = await sign({ email: 'Someone@Example.com' });
        await expect(
            verifyAccessToken(token, { teamDomain, audience, keys }),
        ).resolves.toBe('someone@example.com');
    });

    it('rejects a token for another application', async () => {
        const token = await sign(
            { email: 'someone@example.com' },
            { audience: 'other-app' },
        );
        await expect(
            verifyAccessToken(token, { teamDomain, audience, keys }),
        ).resolves.toBeUndefined();
    });

    it('rejects a token from another team', async () => {
        const token = await sign(
            { email: 'someone@example.com' },
            { issuer: 'https://evil.cloudflareaccess.com' },
        );
        await expect(
            verifyAccessToken(token, { teamDomain, audience, keys }),
        ).resolves.toBeUndefined();
    });

    it('rejects a token signed with another key', async () => {
        const other = await generateKeyPair('RS256');
        const token = await new SignJWT({ email: 'someone@example.com' })
            .setProtectedHeader({ alg: 'RS256', kid: 'test' })
            .setIssuer(`https://${teamDomain}`)
            .setAudience(audience)
            .setExpirationTime('1h')
            .sign(other.privateKey);
        await expect(
            verifyAccessToken(token, { teamDomain, audience, keys }),
        ).resolves.toBeUndefined();
    });

    it('rejects a token without an email', async () => {
        const token = await sign({ sub: 'service-token' });
        await expect(
            verifyAccessToken(token, { teamDomain, audience, keys }),
        ).resolves.toBeUndefined();
    });

    it('rejects garbage', async () => {
        await expect(
            verifyAccessToken('not-a-jwt', { teamDomain, audience, keys }),
        ).resolves.toBeUndefined();
    });
});
