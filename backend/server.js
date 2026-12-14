
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Database Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "student_management"
});

// Connect Database
db.connect((err) => {
    if (err) {
        console.log("Database Connection Failed:", err.message);
    } else {
        console.log("Database Connected Successfully!");
    }
});

// Home Route
app.get("/", (req, res) => {
    res.send("Student Management System API is Running!");
});

// Test Database
app.get("/test-db", (req, res) => {
    db.query("SELECT 1", (err, result) => {
        if (err) {
            return res.status(500).send("Database Connection Failed!");
        }
        res.send("Database Connected Successfully!");
    });
});

// GET All Students
app.get("/api/students", (req, res) => {
    db.query("SELECT * FROM students", (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(result);
    });
});

// GET Student By ID
app.get("/api/students/:id", (req, res) => {
    db.query(
        "SELECT * FROM students WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json(result);
        }
    );
});

// POST Add Student
app.post("/api/students", (req, res) => {
    const { name, email, age, course } = req.body;

    if (!name || !email || !age || !course) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    db.query(
        "INSERT INTO students (name, email, age, course) VALUES (?, ?, ?, ?)",
        [name, email, age, course],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: "Student Added Successfully!",
                id: result.insertId
            });
        }
    );
});

// PUT Update Student
app.put("/api/students/:id", (req, res) => {
    const { name, email, age, course } = req.body;

    db.query(
        "UPDATE students SET name = ?, email = ?, age = ?, course = ? WHERE id = ?",
        [name, email, age, course, req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Student Not Found"
                });
            }

            res.json({
                message: "Student Updated Successfully!"
            });
        }
    );
});

// DELETE Student
app.delete("/api/students/:id", (req, res) => {
    db.query(
        "DELETE FROM students WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Student Not Found"
                });
            }

            res.json({
                message: "Student Deleted Successfully!"
            });
        }
    );
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
