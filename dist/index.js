"use strict";
/**
 * @freelang/database-driver
 * Zero-dependency database driver for FreeLang ecosystem
 * Replaces npm sqlite3, pg, mongoose
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseDriver = exports.createSQLiteDatabase = exports.SQLiteDatabase = exports.SQLitePool = exports.QueryBuilder = void 0;
// Class exports
var query_builder_1 = require("./query-builder");
Object.defineProperty(exports, "QueryBuilder", { enumerable: true, get: function () { return query_builder_1.QueryBuilder; } });
var pool_1 = require("./pool");
Object.defineProperty(exports, "SQLitePool", { enumerable: true, get: function () { return pool_1.SQLitePool; } });
var sqlite_1 = require("./sqlite");
Object.defineProperty(exports, "SQLiteDatabase", { enumerable: true, get: function () { return sqlite_1.SQLiteDatabase; } });
Object.defineProperty(exports, "createSQLiteDatabase", { enumerable: true, get: function () { return sqlite_1.createSQLiteDatabase; } });
// Re-export for convenience
const query_builder_2 = require("./query-builder");
const pool_2 = require("./pool");
const sqlite_2 = require("./sqlite");
exports.DatabaseDriver = {
    SQLite: sqlite_2.SQLiteDatabase,
    QueryBuilder: query_builder_2.QueryBuilder,
    Pool: pool_2.SQLitePool,
    createDatabase: sqlite_2.createSQLiteDatabase,
};
exports.default = exports.DatabaseDriver;
//# sourceMappingURL=index.js.map