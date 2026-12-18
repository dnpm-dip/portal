import { createHash } from 'node:crypto';
import type { IAssistantConfig, IAssistantUser } from '../types';

const CACHE_TTL_MS = 60_000;

interface IIntrospectionResponse {
    active?: boolean;
    sub?: string;
    name?: string;
    permissions?: { name?: string }[];
}

interface ICacheEntry {
    user: IAssistantUser | null;
    expiresAt: number;
}

/**
 * Introspects a bearer token against Authup (`POST {authupUrl}token/introspect`,
 * form-encoded, same Bearer header) and caches the result for 60 s, keyed by a
 * SHA-256 of the token. Returns null when the token is inactive.
 */
export class TokenIntrospector {
    private readonly cache = new Map<string, ICacheEntry>();

    constructor(private readonly fetchImpl?: typeof fetch) {}

    async introspect(config: IAssistantConfig, token: string): Promise<IAssistantUser | null> {
        const key = createHash('sha256').update(token).digest('hex');
        const cached = this.cache.get(key);

        if (cached && cached.expiresAt > Date.now()) {
            return cached.user;
        }

        const doFetch = this.fetchImpl ?? fetch;
        const url = `${config.authupUrl}token/introspect`;

        let response: Response;

        try {
            response = await doFetch(url, {
                method: 'POST',
                headers: {
                    'content-type': 'application/x-www-form-urlencoded',
                    authorization: `Bearer ${token}`,
                },
                body: `token=${encodeURIComponent(token)}`,
            });
        } catch {
            return null;
        }

        if (!response.ok) {
            return null;
        }

        let data: IIntrospectionResponse;

        try {
            data = await response.json() as IIntrospectionResponse;
        } catch {
            return null;
        }

        const user: IAssistantUser | null = data.active === true && data.sub ?
            {
                id: data.sub,
                name: data.name ?? '',
                permissions: (data.permissions ?? [])
                    .map((p) => p.name)
                    .filter((n): n is string => typeof n === 'string'),
            } :
            null;

        this.cache.set(key, { user, expiresAt: Date.now() + CACHE_TTL_MS });

        return user;
    }
}

let shared: TokenIntrospector | undefined;

export function getTokenIntrospector(): TokenIntrospector {
    shared ??= new TokenIntrospector();

    return shared;
}
