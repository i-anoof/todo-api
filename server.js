import express from "express";

const app = express ();
app.use(express.json());

let todos = [
    { id: 1, text: "Learn Express", done: false },
];
let nextId = 2;

//Read all
app.get("/api/todos", (req, res) => {
    res.json(todos);
});

//Create
app.post("/api/todos", (req, res) => {
    const text = (req.body.text || "").trim();

    if (text === "") {
        return res.status(400).json({ error: "Text is required"});
    }

    const todo = { id: nextId++, text: text, done: false };
    todos.push(todo);
    res.status(201).json(todo);
});

//Toggle done
app.patch("/api/todos/:id", (req, res) => {
    const todo = todos.find((t) => t.id === Number(req.params.id));

    if (!todo) {
        return res.status(404).json({ error: "Not found"});
    }

    todo.done = !todo.done;
    res.json(todo);
});

//Delete
app.delete("/api/todos/:id", (req, res) => {
    todos = todos.filter((t) => t.id!== Number(req.params.id));
    res.status(204).end();
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000")
})