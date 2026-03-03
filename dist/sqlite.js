"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SQLiteDatabase = void 0;
exports.createSQLiteDatabase = createSQLiteDatabase;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const pool_1 = require("./pool");
/**
 * SQLite Database Driver
 * Zero-dependency database driver for FreeLang ecosystem
 * Replaces npm sqlite3 and pg
 */
class SQLiteDatabase {
    constructor(filePath, options) {
        this.pool = null;
        this.isClosed = false;
        if (!filePath || !filePath.trim()) {
            throw new Error('Database file path is required');
        }
        const usePool = options?.usePool ?? true;
        const poolSize = options?.poolSize ?? 5;
        this.usePool = usePool;
        if (usePool) {
            this.pool = new pool_1.SQLitePool(filePath, poolSize);
            this.db = this.pool.acquire();
        }
        else {
            this.db = new better_sqlite3_1.default(filePath, {
                readonly: options?.readonly ?? false,
                fileMustExist: options?.fileMustExist ?? false,
                timeout: options?.timeout ?? 5000,
                verbose: options?.verbose ? console.log : undefined,
            });
            this.applyOptimizations();
        }
    }
    /**
     * Apply performance optimizations
     */
    applyOptimizations() {
        try {
            this.db.pragma('journal_mode = WAL');
            this.db.pragma('cache_size = 10000');
            this.db.pragma('synchronous = NORMAL');
            this.db.pragma('mmap_size = 268435456');
            this.db.pragma('busy_timeout = 5000');
        }
        catch (error) {
            console.error('Failed to apply optimizations:', error);
        }
    }
    /**
     * Execute a query and return all rows
     */
    query(sql, params) {
        if (this.isClosed) {
            throw new Error('Database is closed');
        }
        try {
            const stmt = this.db.prepare(sql);
            const result = params ? stmt.all(...params) : stmt.all();
            return result;
        }
        catch (error) {
            throw new Error(`Query failed: ${error}`);
        }
    }
    /**
     * Execute a query and return the first row
     */
    get(sql, params) {
        if (this.isClosed) {
            throw new Error('Database is closed');
        }
        try {
            const stmt = this.db.prepare(sql);
            const result = params ? stmt.get(...params) : stmt.get();
            return result;
        }
        catch (error) {
            throw new Error(`Get failed: ${error}`);
        }
    }
    /**
     * Execute an INSERT/UPDATE/DELETE statement
     */
    run(sql, params) {
        if (this.isClosed) {
            throw new Error('Database is closed');
        }
        try {
            const stmt = this.db.prepare(sql);
            const info = params ? stmt.run(...params) : stmt.run();
            return {
                changes: info.changes,
                lastInsertRowid: info.lastInsertRowid,
            };
        }
        catch (error) {
            throw new Error(`Run failed: ${error}`);
        }
    }
    /**
     * Execute a transaction
     */
    transaction(callback) {
        if (this.isClosed) {
            throw new Error('Database is closed');
        }
        const tx = {
            query: (sql, params) => this.query(sql, params),
            get: (sql, params) => this.get(sql, params),
            run: (sql, params) => this.run(sql, params),
        };
        try {
            const fn = this.db.transaction(() => callback(tx));
            return fn();
        }
        catch (error) {
            throw new Error(`Transaction failed: ${error}`);
        }
    }
    /**
     * Close the database connection
     */
    close() {
        if (this.isClosed)
            return;
        this.isClosed = true;
        try {
            if (this.pool) {
                this.pool.release(this.db);
                this.pool.close();
            }
            else {
                this.db.close();
            }
        }
        catch (error) {
            console.error('Error closing database:', error);
        }
    }
    /**
     * Get database statistics
     */
    stats() {
        if (this.isClosed) {
            throw new Error('Database is closed');
        }
        return {
            changes: this.db.getRowsModified?.() ?? 0,
            readOnly: this.db.readonly ?? false,
        };
    }
    /**
     * Execute raw pragma command
     */
    pragma(name, value) {
        if (this.isClosed) {
            throw new Error('Database is closed');
        }
        try {
            if (value !== undefined) {
                return this.db.pragma(name, { simple: true });
            }
            return this.db.pragma(name, { simple: true });
        }
        catch (error) {
            throw new Error(`Pragma failed: ${error}`);
        }
    }
}
exports.SQLiteDatabase = SQLiteDatabase;
/**
 * Factory function for creating SQLiteDatabase
 */
function createSQLiteDatabase(filePath, options) {
    return new SQLiteDatabase(filePath, options);
}
//# sourceMappingURL=sqlite.js.map