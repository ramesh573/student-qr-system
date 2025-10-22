const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');
const { User, Student } = require('../models');
require('dotenv').config();

const createTestUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student-qr-system?directConnection=true');
        console.log('Connected to MongoDB');

        // Hash password for all users
        const password = await bcrypt.hash('password123', 10);

        const studentCollegeId = 'A21098765432';

        const testUsers = [
            {
                username: studentCollegeId, // Use College ID as username for consistency
                password: password,
                role: 'student',
                department: 'CSE'
            },
            {
                username: 'faculty1',
                password: password,
                role: 'faculty',
                department: 'CSE'
            },
            {
                username: 'admin1',
                password: password,
                role: 'admin'
            }
        ];

        // Clear existing test users
        await User.deleteMany({ 
            username: { $in: [...testUsers.map(user => user.username), 'student1'] } // Also clear old 'student1'
        });
        await Student.deleteOne({ collegeId: studentCollegeId });

        // Insert new test users
        const createdUsers = await User.insertMany(testUsers);
        
        // Find the student user
        const studentUser = createdUsers.find(user => user.role === 'student');
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const verificationUrl = `${frontendUrl}/verify/${studentCollegeId}`;
        const qrCode = await QRCode.toDataURL(verificationUrl);
        
        // Create student profile
        const student = new Student({
            name: 'Test Student',
            collegeId: studentCollegeId,
            department: 'CSE',
            year: 3,
            email: 'test.student@example.com',
            phoneNumber: '1234567890',
            userId: studentUser._id,
            qrCode: qrCode
        });
        
        await student.save();

        console.log('\n✅ Test users and student profile created successfully!');
        console.log('\nLogin Credentials:');
        console.log('1. Student Login:');
        console.log(`   Username: ${studentCollegeId}`);
        console.log('   Password: password123');
        console.log('\n2. Faculty Login:');
        console.log('   Username: faculty1');
        console.log('   Password: password123');
        console.log('\n3. Admin Login:');
        console.log('   Username: admin1');
        console.log('   Password: password123');

    } catch (error) {
        console.error('Error creating test users:', error);
    } finally {
        await mongoose.disconnect();
    }
};

createTestUsers();