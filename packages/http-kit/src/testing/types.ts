import type { HTTPClientOptions } from '../client';

export type FakeRequest = {
    method: string,
    url: string,
    body?: unknown,
    params: Record<string, string>,
    headers: Record<string, string>
};

export type FakeHandler = (request: FakeRequest) => unknown | Promise<unknown>;

export type FakeHandlerMap = Record<string, FakeHandler>;

export type FakeClientOptions = HTTPClientOptions & {
    handlers?: FakeHandlerMap,
    fallback?: FakeHandler
};

export type RouteMatch = {
    handler: FakeHandler,
    params: Record<string, string>
};
