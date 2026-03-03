/**
 * @freelang/database-driver
 * Zero-dependency database driver for FreeLang ecosystem
 * Replaces npm sqlite3, pg, mongoose
 */

// Type exports
export type {
  DBConfig,
  SQLiteOptions,
  RunResult,
  SQLCondition,
  QueryResult,
  Transaction,
  TransactionCallback,
  SQLOperator,
  IDatabase,
} from './types';

// Class exports
export { QueryBuilder } from './query-builder';
export { SQLitePool } from './pool';
export { SQLiteDatabase, createSQLiteDatabase } from './sqlite';

// Re-export for convenience
import { QueryBuilder } from './query-builder';
import { SQLitePool } from './pool';
import { SQLiteDatabase, createSQLiteDatabase } from './sqlite';

export const DatabaseDriver = {
  SQLite: SQLiteDatabase,
  QueryBuilder,
  Pool: SQLitePool,
  createDatabase: createSQLiteDatabase,
};

export default DatabaseDriver;
