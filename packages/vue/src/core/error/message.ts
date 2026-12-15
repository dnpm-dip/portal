import {
    isClientError,
    isClientErrorDueNetworkIssue,
    isClientErrorDueTimeout,
} from 'hapic';
import {
    HTTP_CLIENT_NETWORK_MESSAGE,
    HTTP_CLIENT_REDIRECT_MESSAGE,
    HTTP_CLIENT_TIMEOUT_MESSAGE,
} from '../http-client';

// A browser reports a redirect it was told not to follow with status 0 instead of the 3xx.
function isClientErrorDueRedirect(error: unknown) : boolean {
    if (!isClientError(error) || !error.response) {
        return false;
    }

    const { status } = error.response;

    return status === 0 || (status >= 300 && status < 400);
}

export function getClientErrorMessage(error: unknown) : string | undefined {
    if (isClientErrorDueTimeout(error)) {
        return HTTP_CLIENT_TIMEOUT_MESSAGE;
    }

    if (isClientErrorDueNetworkIssue(error)) {
        return HTTP_CLIENT_NETWORK_MESSAGE;
    }

    if (isClientErrorDueRedirect(error)) {
        return HTTP_CLIENT_REDIRECT_MESSAGE;
    }

    return undefined;
}
