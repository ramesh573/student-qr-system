const express = require('express');
const router = express.Router();
const { Student, User } = require('../models');
const { authMiddleware, roleCheck } = require('../middleware/auth');

// GET /api/students/profile
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) {
            return res.status(404).json({ message: 'Student profile not found' });
        }
        res.json(student);
    } catch (err) {
        console.error('Get Profile Error:', err);
        res.status(500).json({ message: 'An error occurred while fetching the profile.' });
    }
});

// GET /api/students/verify/:collegeId
router.get('/verify/:collegeId', async (req, res) => {
    try {
        const student = await Student.findOne({ collegeId: req.params.collegeId });
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        
        res.json({
            name: student.name,
            collegeId: student.collegeId,
            department: student.department,
            year: student.year,
            verified: true
        });
    } catch (error) {
        console.error('QR Verification Error:', error);
        res.status(500).json({ message: 'An error occurred during verification.' });
    }
});

// GET /api/students
router.get('/', authMiddleware, roleCheck(['admin', 'faculty']), async (req, res) => {
    try {
        // The query is now always empty to fetch all students for both faculty and admins.
        const query = {};
        const students = await Student.find(query);
        res.json(students);
    } catch (error) {
        console.error('Get All Students Error:', error);
        res.status(500).json({ message: 'An error occurred while fetching students.' });
    }
});

// PUT /api/students/:id
router.put('/:id', authMiddleware, roleCheck(['admin', 'faculty']), async (req, res) => {
    try {
        const { name, department, year, phoneNumber, email } = req.body;
        const studentId = req.params.id;

        // For faculty, first check if they are allowed to edit this student
        if (req.user.role === 'faculty') {
            const studentToVerify = await Student.findById(studentId);
            if (!studentToVerify) {
                return res.status(404).json({ message: 'Student not found' });
            }
            if (studentToVerify.department !== req.user.department) {
                return res.status(403).json({ message: 'Access denied. You can only edit students in your own department.' });
            }
        }

        // Use findByIdAndUpdate for an atomic and safe update operation
        const updatedStudent = await Student.findByIdAndUpdate(
            studentId,
            { $set: { name, department, year, phoneNumber, email } },
            { new: true, runValidators: true } // `new: true` returns the updated document
        );

        if (!updatedStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(updatedStudent);
    } catch (error) {
        console.error('Update Student Error:', error);
        res.status(500).json({ message: 'An error occurred while updating the student.' });
    }
});

// DELETE /api/students/:id
router.delete('/:id', authMiddleware, roleCheck(['admin']), async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        if (student.userId) {
            await User.findByIdAndDelete(student.userId);
        }

        await Student.findByIdAndDelete(req.params.id);

        res.json({ message: 'Student and associated user account deleted successfully.' });
    } catch (error) {
        console.error('Delete Student Error:', error);
        res.status(500).json({ message: 'An error occurred while deleting the student.' });
    }
});

// GET /api/students/qr-test/:collegeId
router.get('/qr-test/:collegeId', async (req, res) => {
    try {
        const student = await Student.findOne({ collegeId: req.params.collegeId });
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json({ qrContent: student.qrCode });
    } catch (error) {
        console.error('QR Test Error:', error);
        res.status(500).json({ message: 'An error occurred on the test endpoint.' });
    }
});

module.exports = router;