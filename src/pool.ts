import Database from 'better-sqlite3';
import { TransactionCallback } from './types';

/**
 * SQLite Connection Pool
 * Manages multiple database connections with acquire/release pattern
 * Inspired by KimDB pattern
 */
export class SQLitePool {
  private dbPath: string;
  private maxConnections: number;
  private availableConnections: Database.Database[] = [];
  private activeConnections: Set<Database.Database> = new Set();
  private waitQueue: Array<() => void> = [];
  private isClosed: boolean = false;

  constructor(dbPath: string, maxConnections: number = 5) {
    if (!dbPath || !dbPath.trim()) {
      throw new Error('Database path is required');
    }
    if (maxConnections < 1) {
      throw new Error('maxConnections must be >= 1');
    }

    this.dbPath = dbPath;
    this.maxConnections = maxConnections;

    // Initialize available connections
    for (let i = 0; i < maxConnections; i++) {
      const db = new Database(dbPath, {
        readonly: false,
        fileMustExist: false,
        timeout: 5000,
      });
      
      // Apply optimizations (KimDB pattern)
      this.applyOptimizations(db);
      this.availableConnections.push(db);
    }
  }

  /**
   * Apply performance optimizations
   */
  private applyOptimizations(db: Database.Database): void {
    try {
      // WAL mode for better concurrency
      db.pragma('journal_mode = WAL');
      
      // Cache size (10MB)
      db.pragma('cache_size = 10000');
      
      // Synchronous mode (balance between safety and speed)
      db.pragma('synchronous = NORMAL');
      
      // Memory mapped I/O (256MB)
      db.pragma('mmap_size = 268435456');
      
      // Busy timeout
      db.pragma('busy_timeout = 5000');
    } catch (error) {
      console.error('Failed to apply optimizations:', error);
    }
  }

  /**
   * Acquire a connection from the pool
   */
  acquire(): Database.Database {
    if (this.isClosed) {
      throw new Error('Pool is closed');
    }

    if (this.availableConnections.length > 0) {
      const db = this.availableConnections.pop()!;
      this.activeConnections.add(db);
      return db;
    }

    // If no available connections, wait
    return new Promise<Database.Database>((resolve) => {
      this.waitQueue.push(() => {
        const db = this.availableConnections.pop()!;
        this.activeConnections.add(db);
        resolve(db);
      });
    }) as any; // Simplified for sync API
  }

  /**
   * Release a connection back to the pool
   */
  release(db: Database.Database): void {
    if (!db) return;

    this.activeConnections.delete(db);
    
    if (this.isClosed) {
      db.close();
      return;
    }

    if (this.waitQueue.length > 0) {
      const callback = this.waitQueue.shift();
      if (callback) {
        this.activeConnections.add(db);
        callback();
      }
    } else {
      this.availableConnections.push(db);
    }
  }

  /**
   * Execute a transaction
   */
  transaction<T>(callback: TransactionCallback<T>): T {
    const db = this.acquire() as Database.Database;
    
    try {
      const tx = db.transaction(callback as any);
      return tx();
    } finally {
      this.release(db);
    }
  }

  /**
   * Close all connections
   */
  close(): void {
    if (this.isClosed) return;

    this.isClosed = true;
    this.waitQueue = [];

    // Close active connections
    for (const db of this.activeConnections) {
      try {
        db.close();
      } catch (error) {
        console.error('Error closing connection:', error);
      }
    }
    this.activeConnections.clear();

    // Close available connections
    for (const db of this.availableConnections) {
      try {
        db.close();
      } catch (error) {
        console.error('Error closing connection:', error);
      }
    }
    this.availableConnections = [];
  }

  /**
   * Get pool statistics
   */
  stats(): { available: number; active: number; max: number } {
    return {
      available: this.availableConnections.length,
      active: this.activeConnections.size,
      max: this.maxConnections,
    };
  }
}
