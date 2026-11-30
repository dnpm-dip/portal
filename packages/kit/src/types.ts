export type ObjectLiteral = Record<string, any>;

export type URlQueryRecordScalarValue = string | string[] | number | number[];
export type URLQueryRecord = Record<
    string,
URlQueryRecordScalarValue | Record<string, URlQueryRecordScalarValue>
>;
