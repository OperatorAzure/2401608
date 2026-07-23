const path = require("path");
const Database = require("better-sqlite3");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "data", "search.db");

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS "2401608" (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    query TEXT NOT NULL,
    query_time TEXT NOT NULL
  )
`);

const insertSearchStmt = db.prepare(
  `INSERT INTO "2401608" (query, query_time) VALUES (?, ?)`
);

function recordSearch(query) {
  const queryTime = new Date().toISOString();
  insertSearchStmt.run(query, queryTime);
}

module.exports = { db, recordSearch };
