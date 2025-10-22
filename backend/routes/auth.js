const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const qrcode = require('qrcode');
const { User, Student } = require('../models');
const { authMiddleware, roleCheck } = require('../middleware/auth');

const router = express.Router();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { username, password, role, department, ...studentData } = req.body;

        if (role === 'student' && (!studentData.name || !studentData.collegeId || !studentData.year || !department || !studentData.email)) {
            return res.status(400).json({ message: 'Name, Registration Number, Year, Department, and Email are required for student registration.' });
        }
        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password is required and must be at least 6 characters long.' });
        }
        if (studentData.collegeId && !/^A2\d{10}$/.test(studentData.collegeId)) {
            return res.status(400).json({ message: 'Registration number must start with "A2" and be followed by 10 digits (e.g., A21234567890).' });
        }
        if (studentData.email && !studentData.email.includes('@')) {
            return res.status(400).json({ message: 'Please provide a valid email address.' });
        }
        if (studentData.phoneNumber && !/^\d{10}$/.test(studentData.phoneNumber)) {
            return res.status(400).json({ message: 'Phone number must be exactly 10 digits.' });
        }

        if (await User.findOne({ username })) {
            return res.status(409).json({ message: 'Username already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            username,
            password: hashedPassword,
            role,
            department: department
        });
        await user.save();

        if (role === 'student') {
            const { password: studentPassword, ...restOfStudentData } = studentData;
            const verificationUrl = `${FRONTEND_URL}/verify/${restOfStudentData.collegeId}`;
            const qrCodeData = await qrcode.toDataURL(verificationUrl);
            
            const student = new Student({
                ...restOfStudentData,
                userId: user._id,
                department: department,
                qrCode: qrCodeData
            });
            await student.save();
        }

        const token = jwt.sign(
            { 
                userId: user._id, 
                role: user.role,
                department: user.department
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({ token, role: user.role });
    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ message: 'An error occurred during registration.' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const token = jwt.sign(
            { 
                userId: user._id, 
                role: user.role,
                department: user.department 
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({ 
            token, 
            role: user.role,
            department: user.department,
            message: `Welcome back, ${user.role}!`
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'An error occurred during login. Please try again.' });
    }
});

// POST /api/auth/verify-password
router.post('/verify-password', authMiddleware, roleCheck(['admin', 'faculty']), async (req, res) => {
    try {
        const { password } = req.body;
        const userId = req.user.userId;

        if (!password) {
            return res.status(400).json({ message: 'Password is required for verification.' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Incorrect password.' });
        }

        res.json({ success: true, message: 'Password verified successfully.' });
    } catch (error) {
        console.error('Password verification error:', error);
        res.status(500).json({ message: 'An error occurred during password verification.' });
    }
});

// POST /api/auth/change-password
router.post('/change-password', authMiddleware, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.userId;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Please provide current and new passwords.' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect current password.' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedNewPassword;
        await user.save();

        res.json({ message: 'Password changed successfully.' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ message: 'An error occurred while changing the password.' });
    }
});

module.exports = router;