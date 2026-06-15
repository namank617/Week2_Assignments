const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Successfully connected to the MySQL database!');

    // --- NEW CODE: Create Table automatically ---
    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS employees (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            department VARCHAR(100) NOT NULL,
            role VARCHAR(100) NOT NULL,
            salary DECIMAL(10, 2) NOT NULL,
            join_date DATE NOT NULL
        );
    `;

    db.query(createTableQuery, (err, result) => {
        if (err) {
            console.error('Error creating table: ' + err.message);
        } else {
            console.log('Employees table is ready!');
        }
    });
    // --------------------------------------------
});

app.get('/', (req, res) => {
    res.send("Hooray! My Node.js server and Database are connected.");
});

// --- NEW CODE: CREATE (Add New Employee) ---
app.post('/api/employees', (req, res) => {
    const { name, department, role, salary, join_date } = req.body;

    if (!name || !department || !role || !salary || !join_date) {
        return res.status(400).json({ error: "All fields are required!" });
    }

    const insertQuery = `
        INSERT INTO employees (name, department, role, salary, join_date) 
        VALUES (?, ?, ?, ?, ?);
    `;

    db.query(insertQuery, [name, department, role, salary, join_date], (err, result) => {
        if (err) {
            console.error('Error inserting employee:', err.message);
            return res.status(500).json({ error: "Database error occurred." });
        }
        
        res.status(201).json({ 
            message: "Employee added successfully!", 
            employeeId: result.insertId 
        });
    });
});
// --------------------------------------------

// --- NEW CODE: READ (Get All Employees) ---
app.get('/api/employees', (req, res) => {
    const selectQuery = "SELECT * FROM employees;";

    db.query(selectQuery, (err, results) => {
        if (err) {
            console.error('Error fetching employees:', err.message);
            return res.status(500).json({ error: "Database error occurred." });
        }
        
        res.status(200).json(results);
    });
});
// -------------------------------------------

// --- NEW CODE: UPDATE (Edit Employee Details) ---
app.put('/api/employees/:id', (req, res) => {
    const { id } = req.params;
    
    const { name, department, role, salary, join_date } = req.body;

    if (!name || !department || !role || !salary || !join_date) {
        return res.status(400).json({ error: "All fields are required!" });
    }

    const updateQuery = `
        UPDATE employees 
        SET name = ?, department = ?, role = ?, salary = ?, join_date = ? 
        WHERE id = ?;
    `;

    db.query(updateQuery, [name, department, role, salary, join_date, id], (err, result) => {
        if (err) {
            console.error('Error updating employee:', err.message);
            return res.status(500).json({ error: "Database error occurred." });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Employee not found!" });
        }
        
        res.status(200).json({ message: "Employee updated successfully!" });
    });
});
// ----------------------------------------------

// --- NEW CODE: DELETE (Remove Employee) ---
app.delete('/api/employees/:id', (req, res) => {
    const { id } = req.params;

    const deleteQuery = "DELETE FROM employees WHERE id = ?;";

    db.query(deleteQuery, [id], (err, result) => {
        if (err) {
            console.error('Error deleting employee:', err.message);
            return res.status(500).json({ error: "Database error occurred." });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Employee not found!" });
        }

        res.status(200).json({ message: "Employee deleted successfully!" });
    });
});
// --------------------------------------------

app.listen(PORT, () => {
    console.log(`Server is successfully running on port ${PORT}!`);
});

