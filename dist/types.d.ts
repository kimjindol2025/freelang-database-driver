/**
 * Common types and interfaces for database driver
 */
/**
 * SQL operators for WHERE clause
 */
export type SQLOperator = '=' | '!=' | '>' | '<' | '>=' | '<=' | 'LIKE' | 'IN' | 'NOT IN' | 'BETWEEN';
/**
 * Database configuration
 */
export interface DBConfig {
    host?: string;
    port?: number;
    user?: string;
    password?: string;
    database?: string;
    filename?: string;
}
/**
 * SQLite specific options
 */
export interface SQLiteOptions {
    readonly?: boolean;
    fileMustExist?: boolean;
    timeout?: number;
    verbose?: boolean;
}
/**
 * Result of INSERT/UPDATE/DELETE operation
 */
export interface RunResult {
    changes: number;
    lastInsertRowid: number | bigint;
}
/**
 * SQL condition for WHERE clause
 */
export interface SQLCondition {
    field: string;
    operator: SQLOperator;
    value: unknown;
}
/**
 * Query result metadata
 */
export interface QueryResult<T = any> {
    rows: T[];
    rowCount: number;
}
/**
 * Transaction callback type
 */
export type TransactionCallback<T> = (tx: Transaction) => T;
/**
 * Transaction interface
 */
export interface Transaction {
    query<T>(sql: string, params?: unknown[]): T[];
    get<T>(sql: string, params?: unknown[]): T | undefined;
    run(sql: string, params?: unknown[]): RunResult;
}
/**
 * Base database driver interface
 */
export interface IDatabase {
    query<T = any>(sql: string, params?: unknown[]): T[];
    get<T = any>(sql: string, params?: unknown[]): T | undefined;
    run(sql: string, params?: unknown[]): RunResult;
    transaction<T>(callback: TransactionCallback<T>): T;
    close(): void;
}
//# sourceMappingURL=types.d.ts.map