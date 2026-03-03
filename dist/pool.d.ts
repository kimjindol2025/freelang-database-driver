import Database from 'better-sqlite3';
import { TransactionCallback } from './types';
/**
 * SQLite Connection Pool
 * Manages multiple database connections with acquire/release pattern
 * Inspired by KimDB pattern
 */
export declare class SQLitePool {
    private dbPath;
    private maxConnections;
    private availableConnections;
    private activeConnections;
    private waitQueue;
    private isClosed;
    constructor(dbPath: string, maxConnections?: number);
    /**
     * Apply performance optimizations
     */
    private applyOptimizations;
    /**
     * Acquire a connection from the pool
     */
    acquire(): Database.Database;
    /**
     * Release a connection back to the pool
     */
    release(db: Database.Database): void;
    /**
     * Execute a transaction
     */
    transaction<T>(callback: TransactionCallback<T>): T;
    /**
     * Close all connections
     */
    close(): void;
    /**
     * Get pool statistics
     */
    stats(): {
        available: number;
        active: number;
        max: number;
    };
}
//# sourceMappingURL=pool.d.ts.map