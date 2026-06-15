const jwt = require('jsonwebtoken');
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const verifyToken = require('../middleware/authMiddleware');

// POST: Register a new user
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // 1. Input Validation: Check if fields are empty
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields (username, email, password) are required."
            });
        }

        // 2. Check if the user already exists in the database
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // 3. Password Hashing: Encrypt the password before storing
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Create and save the new user in MySQL
        const newUser = await User.create({
            username,
            email,
            password: hashedPassword
        });

        // 5. Send Professional Success Response
        return res.status(201).json({
            success: true,
            message: "User registered successfully.",
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email
            }
        });

    } catch (error) {
        console.error("Error during registration:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error occurred."
        });
    }
});

// POST: Authenticate user & get token (Login)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Input Validation: Check if fields are empty
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Both email and password are required."
            });
        }

        // 2. Check if the user exists in the database
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // 3. Verify Password: Compare entered password with database hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // 4. Generate JWT Token: If password matches, create a secure session token
        const token = jwt.sign(
            { id: user.id }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1d' }
        );

        // 5. Send Professional Success Response with the Token
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token: token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Error during login:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error occurred."
        });
    }
});

router.get('/dashboard', verifyToken, async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });

        if (!user) {
            return res.status(444).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Welcome to the secure dashboard!",
            data: user
        });

    } catch (error) {
        console.error("Error fetching dashboard data:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error occurred."
        });
    }
});

module.exports = router;

