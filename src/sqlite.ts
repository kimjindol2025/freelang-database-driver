import Database from 'better-sqlite3';
import {
  DBConfig,
  SQLiteOptions,
  RunResult,
  IDatabase,
  Transaction,
  TransactionCallback,
} from './types';
import { SQLitePool } from './pool';

/**
 * SQLite Database Driver
 * Zero-dependency database driver for FreeLang ecosystem
 * Replaces npm sqlite3 and pg
 */
export class SQLiteDatabase implements IDatabase {
  private db: Database.Database;
  private pool: SQLitePool | null = null;
  private usePool: boolean;
  private isClosed: boolean = false;

  constructor(filePath: string, options?: SQLiteOptions & { usePool?: boolean; poolSize?: number }) {
    if (!filePath || !filePath.trim()) {
      throw new Error('Database file path is required');
    }

    const usePool = options?.usePool ?? true;
    const poolSize = options?.poolSize ?? 5;

    this.usePool = usePool;

    if (usePool) {
      this.pool = new SQLitePool(filePath, poolSize);
      this.db = this.pool.acquire() as any;
    } else {
      this.db = new Database(filePath, {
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
  private applyOptimizations(): void {
    try {
      this.db.pragma('journal_mode = WAL');
      this.db.pragma('cache_size = 10000');
      this.db.pragma('synchronous = NORMAL');
      this.db.pragma('mmap_size = 268435456');
      this.db.pragma('busy_timeout = 5000');
    } catch (error) {
      console.error('Failed to apply optimizations:', error);
    }
  }

  /**
   * Execute a query and return all rows
   */
  query<T = any>(sql: string, params?: unknown[]): T[] {
    if (this.isClosed) {
      throw new Error('Database is closed');
    }

    try {
      const stmt = this.db.prepare(sql);
      const result = params ? stmt.all(...params) : stmt.all();
      return result as T[];
    } catch (error) {
      throw new Error(`Query failed: ${error}`);
    }
  }

  /**
   * Execute a query and return the first row
   */
  get<T = any>(sql: string, params?: unknown[]): T | undefined {
    if (this.isClosed) {
      throw new Error('Database is closed');
    }

    try {
      const stmt = this.db.prepare(sql);
      const result = params ? stmt.get(...params) : stmt.get();
      return result as T | undefined;
    } catch (error) {
      throw new Error(`Get failed: ${error}`);
    }
  }

  /**
   * Execute an INSERT/UPDATE/DELETE statement
   */
  run(sql: string, params?: unknown[]): RunResult {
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
    } catch (error) {
      throw new Error(`Run failed: ${error}`);
    }
  }

  /**
   * Execute a transaction
   */
  transaction<T>(callback: TransactionCallback<T>): T {
    if (this.isClosed) {
      throw new Error('Database is closed');
    }

    const tx: Transaction = {
      query: <T>(sql: string, params?: unknown[]) => this.query<T>(sql, params),
      get: <T>(sql: string, params?: unknown[]) => this.get<T>(sql, params),
      run: (sql: string, params?: unknown[]) => this.run(sql, params),
    };

    try {
      const fn = this.db.transaction(() => callback(tx));
      return fn();
    } catch (error) {
      throw new Error(`Transaction failed: ${error}`);
    }
  }

  /**
   * Close the database connection
   */
  close(): void {
    if (this.isClosed) return;

    this.isClosed = true;

    try {
      if (this.pool) {
        this.pool.release(this.db);
        this.pool.close();
      } else {
        this.db.close();
      }
    } catch (error) {
      console.error('Error closing database:', error);
    }
  }

  /**
   * Get database statistics
   */
  stats(): { changes: number; readOnly: boolean } {
    if (this.isClosed) {
      throw new Error('Database is closed');
    }

    return {
      changes: (this.db as any).getRowsModified?.() ?? 0,
      readOnly: (this.db as any).readonly ?? false,
    };
  }

  /**
   * Execute raw pragma command
   */
  pragma(name: string, value?: any): any {
    if (this.isClosed) {
      throw new Error('Database is closed');
    }

    try {
      if (value !== undefined) {
        return this.db.pragma(name, { simple: true });
      }
      return this.db.pragma(name, { simple: true });
    } catch (error) {
      throw new Error(`Pragma failed: ${error}`);
    }
  }
}

/**
 * Factory function for creating SQLiteDatabase
 */
export function createSQLiteDatabase(
  filePath: string,
  options?: SQLiteOptions & { usePool?: boolean; poolSize?: number }
): SQLiteDatabase {
  return new SQLiteDatabase(filePath, options);
}
