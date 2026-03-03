import { SQLiteOptions, RunResult, IDatabase, TransactionCallback } from './types';
/**
 * SQLite Database Driver
 * Zero-dependency database driver for FreeLang ecosystem
 * Replaces npm sqlite3 and pg
 */
export declare class SQLiteDatabase implements IDatabase {
    private db;
    private pool;
    private usePool;
    private isClosed;
    constructor(filePath: string, options?: SQLiteOptions & {
        usePool?: boolean;
        poolSize?: number;
    });
    /**
     * Apply performance optimizations
     */
    private applyOptimizations;
    /**
     * Execute a query and return all rows
     */
    query<T = any>(sql: string, params?: unknown[]): T[];
    /**
     * Execute a query and return the first row
     */
    get<T = any>(sql: string, params?: unknown[]): T | undefined;
    /**
     * Execute an INSERT/UPDATE/DELETE statement
     */
    run(sql: string, params?: unknown[]): RunResult;
    /**
     * Execute a transaction
     */
    transaction<T>(callback: TransactionCallback<T>): T;
    /**
     * Close the database connection
     */
    close(): void;
    /**
     * Get database statistics
     */
    stats(): {
        changes: number;
        readOnly: boolean;
    };
    /**
     * Execute raw pragma command
     */
    pragma(name: string, value?: any): any;
}
/**
 * Factory function for creating SQLiteDatabase
 */
export declare function createSQLiteDatabase(filePath: string, options?: SQLiteOptions & {
    usePool?: boolean;
    poolSize?: number;
}): SQLiteDatabase;
//# sourceMappingURL=sqlite.d.ts.map