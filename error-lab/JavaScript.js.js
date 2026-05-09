const express = require('express');
const Joi = require('joi'); // Validation library
const app = express();
const PORT = 3000;

app.use(express.json());

// --- Mock Database ---
let users = [];

/**
 * STEP 2: Server-Side Validation Schema
 * We define exactly what a "User" should look like.
 */
const userSchema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    password: Joi.string().pattern(new RegExp('^[a-zA-Z0-9]{8,30}$')).required()
        .messages({
            'string.pattern.base': 'Password must be 8-30 characters long and alphanumeric.'
        }),
    email: Joi.string().email().required(),
    age: Joi.number().integer().min(18).max(100)
});

/**
 * STEP 3 & 4: Handling Validation & Authentication Errors
 */
app.post('/v1/register', (req, res) => {
    // 1. Perform Validation
    const { error, value } = userSchema.validate(req.body);

    if (error) {
        // STEP 5: Clear, User-friendly error communication
        // STEP 6: 400 Bad Request (Client Error)
        return res.status(400).json({
            status: 'error',
            type: 'Validation Error',
            message: error.details[0].message 
        });
    }

    // 2. Simulate Authentication Error
    if (value.username === 'admin') {
        // STEP 6: 403 Forbidden (Authorization Error)
        return res.status(403).json({
            status: 'error',
            message: 'Registration as admin is not permitted.'
        });
    }

    users.push(value);
    res.status(201).json({ status: 'success', message: 'User registered!' });
});

/**
 * STEP 4: System / Server Error Handling
 * Using a "Try-Catch" block to prevent the app from crashing.
 */
app.get('/v1/data', (req, res) => {
    try {
        // Simulating a database failure
        throw new Error("Database connection lost");
    } catch (err) {
        // STEP 7: Log error internally, show friendly message to user
        console.error("INTERNAL LOG:", err.message);

        // STEP 6: 500 Internal Server Error
        res.status(500).json({
            status: 'error',
            message: 'Something went wrong on our end. Please try again later.'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Validation & Error Handling Demo running on http://localhost:${PORT}`);
});