import type { IPreparedQueryAPI, ISimilarityAPI, IValidationAPI } from '@dnpm-dip/http-kit';
import type { IKaplanMeierAPI, IQueryAPI } from '../../domains';

export interface IMTBAPIClient {
    readonly similarity : ISimilarityAPI;
    readonly kaplanMeier : IKaplanMeierAPI;
    readonly preparedQuery : IPreparedQueryAPI;
    readonly query : IQueryAPI;
    readonly validation : IValidationAPI;
}
