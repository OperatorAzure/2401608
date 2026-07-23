const request = require("supertest");
const fs = require("fs");
const path = require("path");

const TEST_DB_PATH = path.join(__dirname, "data", "test-search.db");
process.env.DB_PATH = TEST_DB_PATH;

const app = require("./server");
const { db } = require("./db");

afterAll(() => {
  db.close();
  fs.rmSync(TEST_DB_PATH, { force: true });
  fs.rmSync(`${TEST_DB_PATH}-wal`, { force: true });
  fs.rmSync(`${TEST_DB_PATH}-shm`, { force: true });
});

describe("GET /search", () => {
  test("valid term returns a results page and is recorded in the database", async () => {
    const res = await request(app).get("/search").query({ term: "hello world" });

    expect(res.status).toBe(200);
    expect(res.text).toContain("You searched for: hello world");

    const rows = db.prepare(`SELECT * FROM "2401608" WHERE query = ?`).all("hello world");
    expect(rows.length).toBe(1);
    expect(rows[0].query_time).toBeTruthy();
  });

  test("XSS payload is rejected and redirected home, not stored", async () => {
    const res = await request(app)
      .get("/search")
      .query({ term: "<script>alert(1)</script>" });

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("/");

    const rows = db.prepare(`SELECT * FROM "2401608" WHERE query LIKE ?`).all("%script%");
    expect(rows.length).toBe(0);
  });

  test("SQL injection payload is rejected and redirected home, not stored", async () => {
    const res = await request(app)
      .get("/search")
      .query({ term: "' OR 1=1; --" });

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("/");

    const rows = db.prepare(`SELECT * FROM "2401608" WHERE query LIKE ?`).all("%OR 1=1%");
    expect(rows.length).toBe(0);
  });

  test("empty term is rejected and redirected home", async () => {
    const res = await request(app).get("/search").query({ term: "" });

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("/");
  });

  test("overlong term is rejected and redirected home", async () => {
    const res = await request(app)
      .get("/search")
      .query({ term: "a".repeat(51) });

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("/");
  });
});
