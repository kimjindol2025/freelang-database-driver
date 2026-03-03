/**
 * @freelang/database-driver
 * Zero-dependency database driver for FreeLang ecosystem
 * Replaces npm sqlite3, pg, mongoose
 */
export type { DBConfig, SQLiteOptions, RunResult, SQLCondition, QueryResult, Transaction, TransactionCallback, SQLOperator, IDatabase, } from './types';
export { QueryBuilder } from './query-builder';
export { SQLitePool } from './pool';
export { SQLiteDatabase, createSQLiteDatabase } from './sqlite';
import { QueryBuilder } from './query-builder';
import { SQLitePool } from './pool';
import { SQLiteDatabase, createSQLiteDatabase } from './sqlite';
export declare const DatabaseDriver: {
    SQLite: typeof SQLiteDatabase;
    QueryBuilder: typeof QueryBuilder;
    Pool: typeof SQLitePool;
    createDatabase: typeof createSQLiteDatabase;
};
export default DatabaseDriver;
//# sourceMappingURL=index.d.ts.map