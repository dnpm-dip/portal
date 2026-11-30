import type { ConnectionReport } from '../../domains/connection-report';

export interface IAdminAPIClient {
    getConnectionReport() : Promise<ConnectionReport>;
}
