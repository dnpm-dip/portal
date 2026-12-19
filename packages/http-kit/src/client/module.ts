import { Client as BaseClient, redactClientError } from 'hapic';
import {
    CodeSystemAPI,
    QueryAPI,
    SiteAPI,
    ValueSetAPI,
} from '../domains';

import type { HTTPClientOptions, IHTTPClient } from './types';

export class HTTPClient extends BaseClient implements IHTTPClient {
    readonly codeSystem: CodeSystemAPI;

    readonly query: QueryAPI;

    readonly site : SiteAPI;

    readonly valueSet : ValueSetAPI;

    constructor(options: HTTPClientOptions = {}) {
        super({
            errorTransform: redactClientError,
            redirect: 'manual',
            ...options,
        });

        this.codeSystem = new CodeSystemAPI({ client: this });
        this.query = new QueryAPI({ client: this });
        this.site = new SiteAPI({ client: this });
        this.valueSet = new ValueSetAPI({ client: this });
    }
}
