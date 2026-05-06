const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const db = new Database("converted.sqlite", { readonly: true });

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/area-codes", (req, res) => {
    const rows = db.prepare(`
        SELECT DISTINCT XAK, POLH
        FROM XAK
        WHERE XAK IS NOT NULL AND TRIM(XAK) <> ''
        ORDER BY XAK, POLH
    `).all();

    res.json(rows);
});

app.get("/api/search", (req, res) => {
    const page = Math.max(parseInt(req.query.page || "1"), 1);
    const limit = Math.min(parseInt(req.query.limit || "100"), 500);
    const offset = (page - 1) * limit;

    const filters = {
        AREA: req.query.AREA || "",
        TELNUM: req.query.TELNUM || "",
        EPON: req.query.EPON || "",
        FONOM: req.query.FONOM || "",
        ONOM: req.query.ONOM || "",
        BERUF: req.query.BERUF || "",
        PERIOCHI: req.query.PERIOCHI || "",
    };

    const where = [];
    const params = {};

    for (const [col, value] of Object.entries(filters)) {
        if (value.trim()) {
            where.push(`${col} LIKE @${col}`);
            params[col] = `${value.trim().toUpperCase()}%`;
        }
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const rows = db.prepare(`
    SELECT AREA, TELNUM, EPON, FONOM, ONOM, BERUF, PERIOCHI
    FROM EPAR
    ${whereSql}
    LIMIT @limit OFFSET @offset
  `).all({
        ...params,
        limit,
        offset,
    });

    res.json({
        rows,
        page
    });
});

app.get("/api/athens", (req, res) => {
    const page = Math.max(parseInt(req.query.page || "1"), 1);
    const limit = Math.min(parseInt(req.query.limit || "100"), 500);
    const offset = (page - 1) * limit;

    const filters = {
        TELNUM: req.query.TELNUM || "",
        EPON: req.query.EPON || "",
        FONOM: req.query.FONOM || "",
        ONOM: req.query.ONOM || "",
        BERUF: req.query.BERUF || "",
        PERIOCHI: req.query.PERIOCHI || "",
    };

    const where = [];
    const params = {};

    for (const [col, value] of Object.entries(filters)) {
        if (value.trim()) {
            where.push(`${col} LIKE @${col}`);
            params[col] = `%${value.trim().toUpperCase()}%`;
        }
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const rows = db.prepare(`
    SELECT TELNUM, EPON, FONOM, ONOM, BERUF, PERIOCHI
    FROM ATHEN
    ${whereSql}
    LIMIT @limit OFFSET @offset
  `).all({
        ...params,
        limit,
        offset
    });

    res.json({
        rows,
        page
    });
});

app.listen(3000, () => {
    console.log("Phonebook ΟΤΕ93 running at http://localhost:3000");
});