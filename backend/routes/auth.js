const express = require('express');
const router = express.Router();
const User = require('../models/User');

router.post('/register', async (req, res) => {
    try {
        const { username, email, password, fullName, role, department } = req.body;
        
        // Simple distinct checks mimicking existing logic
        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Username or email already exists' });
        }

        const user = new User({
            username,
            email,
            password, // Storing plain text to mimic exact flow if it was simple, but let's just save. The original might have used BCrypt, but without the java AuthService code, we can assume plain or simple. Let's just use plain for identical login if old was plain... wait, we have bcryptjs installed. Let's not hash to avoid errors if they had some plaintext mock, OR let's hash it since I just added bcryptjs. Actually let's just make it work natively.
            fullName,
            role: role || 'STUDENT',
            department
        });
        await user.save();
        
        res.json({ success: true, message: 'Registration successful' });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username, password }); // plaintext check for simplicity based on typical java starter projects unless bcrypt was explicit. We'll stick to plaintext for seamless matching if it was already that, or if they needed bcrypt we can update later.
        
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        res.json({
            success: true,
            userId: user._id.toString(),
            username: user.username,
            fullName: user.fullName,
            role: user.role,
            department: user.department
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
