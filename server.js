import express from "express";

import Database from "better-sqlite3";

const db = new Database("todos.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT ,
    text TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)
    `);

const app = express ();
app.use(express.json());

//Read all
app.get("/api/todos", (req, res) => {
    const filter = req.query.done;

    let rows;
    if (filter !== undefined && filter !== "true" && filter !== "false") {
      return res.status(400).json({ error: "done must be true or false" });
    }

    if (filter === undefined) {
        rows = db.prepare("SELECT * FROM todos ORDER BY id").all();
    } else {
        rows = db.prepare("SELECT * FROM todos WHERE done = ? ORDER BY id").all(filter === "true" ? 1 : 0);
    }

    const todos = rows.map((rows) => ({ ...rows, done: Boolean(rows.done) }));
    res.json(todos);
});

app.get("/api/todos/:id", (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare("SELECT * FROM todos WHERE id = ?").get(id);

    if (!row) {
        return res.status(404).json({ error: "Not found"});
    }

    res.json({...row, done:Boolean(row.done) });
});

//Create
app.post("/api/todos", (req, res) => {
    const text = (req.body.text || "").trim();

    if (text === "") {
        return res.status(400).json({ error: "Text is required"});
    }

    const result = db.prepare("INSERT INTO todos (text) VALUES (?)").run(text);

    const id = (result.lastInsertRowid);
    const row = db.prepare("SELECT * FROM todos WHERE id = ?").get(id);
    res.status(201).json({ ...row, done: Boolean(row.done) });
});

app.put("/api/todos/:id", (req, res) => {
    const id = Number(req.params.id);
    const text = (req.body.text || "").trim();

    if (text === "") {
        return res.status(400).json({ error: "Text is required"});
    }


    const result = db
        .prepare("UPDATE todos SET text = ? WHERE id = ?")
        .run(text, id);

    if (result.changes === 0) {
        return res.status(404).json({ error: "Not found"})
    }

    const row = db.prepare("SELECT * FROM todos WHERE id = ?").get(id);
    res.json({ ...row, done: Boolean(row.done) });
});

//Toggle done
app.patch("/api/todos/:id", (req, res) => {
    const id = Number(req.params.id);
    const result = db
        .prepare("UPDATE todos SET done = 1 - done WHERE id = ?")
        .run(id);

    if (result.changes === 0) {
        return res.status(404).json({ error: "Not Found"});
    }

    const row = db.prepare("SELECT * FROM todos WHERE id = ?").get(id);
    res.json({ ...row, done: Boolean(row.done) });
});

//Delete
app.delete("/api/todos/:id", (req, res) => {
    const result = db
        .prepare("DELETE FROM todos WHERE id = ?")
        .run(Number(req.params.id));

if (result.changes === 0) {
    return res.status(404).json({ error: "Not found"});
}
res.status(204).end();
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});