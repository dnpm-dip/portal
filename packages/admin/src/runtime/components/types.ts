export type RecordView = {
    name: string,
    /** Below the record, prefixed by its group: `access/roles`. */
    path: string,
    /** Any of these shows the view. */
    permissions: string[],
    /** Holds Authup's permission checker, which needs no assignment permission. */
    checker?: boolean,
};
