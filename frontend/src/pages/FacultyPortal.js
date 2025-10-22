import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from './AuthContext';

// --- FIX: Moved FacultyDashboard component logic directly into this file ---
const FacultyDashboard = ({ students, loading, error, userRole, onEdit, onDelete }) => {
  // State for modal is local to the dashboard
  const [editingStudent, setEditingStudent] = useState(null); // Student object to edit
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEditClick = (student) => {
    onEdit(student);
  };

  if (loading) return <div className="text-center p-4">Loading students...</div>;
  if (error) return <div className="text-center p-4 text-red-600">{error}</div>;

  return (
    <div className="bg-white shadow-lg rounded-lg p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Student Dashboard</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-200">
            <tr>
              <th className="py-2 px-4 border-b text-left">Name</th>
              <th className="py-2 px-4 border-b text-left">Registration Number</th>
              <th className="py-2 px-4 border-b text-left">Department</th>
              <th className="py-2 px-4 border-b text-left">Year</th>
              <th className="py-2 px-4 border-b text-left">Phone</th>
              {(userRole === 'admin' || userRole === 'faculty') && (
                <th className="py-2 px-4 border-b text-left">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {students.length > 0 ? (
              students.map((student) => (
                <tr key={student._id} className="hover:bg-gray-50">
                  <td className="py-2 px-4 border-b">{student.name}</td>
                  <td className="py-2 px-4 border-b">{student.collegeId}</td>
                  <td className="py-2 px-4 border-b">{student.department}</td>
                  <td className="py-2 px-4 border-b">{student.year}</td>
                  <td className="py-2 px-4 border-b">{student.phoneNumber || 'N/A'}</td>
                  {(userRole === 'admin' || userRole === 'faculty') && (
                    <td className="py-2 px-4 border-b">
                      <button
                        onClick={() => handleEditClick(student)}
                        className="text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        Edit
                      </button>
                      {userRole === 'admin' && ( // Only admins can delete
                        <button onClick={() => onDelete(student._id)} className="text-red-600 hover:text-red-800 font-semibold ml-4">Delete</button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-4">No students found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// A new component for the Edit Modal
const EditStudentModal = ({ student, onClose, onSave }) => {
  const [formData, setFormData] = useState(student);
  const [error, setError] = useState('');

  useEffect(() => {
    setFormData(student);
  }, [student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(''); // Clear previous errors

    // Add validation
    if (formData.phoneNumber && !/^\d{10}$/.test(formData.phoneNumber)) {
      setError('Phone number must be exactly 10 digits.');
      return;
    }

    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <h3 className="text-2xl font-bold mb-6">Edit Student: {student.name}</h3>
        {error && <div className="p-3 mb-4 bg-red-100 text-red-700 rounded-md">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Year</label>
            <input
              type="number"
              name="year"
              value={formData.year}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Phone Number</label>
            <input
              type="text"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Department</label>
            <input
              type="text"
              name="department"
              value={formData.department || ''}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email || ''}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded">
              Cancel
            </button>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const FacultyProfile = () => {
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [isPasswordChanging, setIsPasswordChanging] = useState(false);
  const { token } = useAuth();

  const handlePasswordFormChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    setIsPasswordChanging(true);
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/change-password`, {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setPasswordSuccess(response.data.message);
      setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setIsPasswordChanging(false);
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-lg p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">My Profile</h2>
      <div className="max-w-lg">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Change Password</h3>
        <form onSubmit={handleChangePassword} className="space-y-6">
          {passwordError && <div className="p-3 bg-red-100 text-red-700 rounded-md">{passwordError}</div>}
          {passwordSuccess && <div className="p-3 bg-green-100 text-green-700 rounded-md">{passwordSuccess}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700">Current Password</label>
            <input type="password" name="currentPassword" value={passwordData.currentPassword} onChange={handlePasswordFormChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">New Password</label>
            <input type="password" name="newPassword" value={passwordData.newPassword} onChange={handlePasswordFormChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
            <input type="password" name="confirmNewPassword" value={passwordData.confirmNewPassword} onChange={handlePasswordFormChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <button type="submit" disabled={isPasswordChanging} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
              {isPasswordChanging ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const RegisterStudent = ({ onRegistrationSuccess }) => {
  const [isFacultyAuthenticated, setIsFacultyAuthenticated] = useState(false);
  const [facultyPassword, setFacultyPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  const { token, department } = useAuth();
  const [studentData, setStudentData] = useState({
    name: '',
    collegeId: '', // This will be the registration number
    year: '',
    department: '',
    password: '',
    confirmPassword: '',
    email: '',
    phoneNumber: ''
  });
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [isRegLoading, setIsRegLoading] = useState(false);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsAuthLoading(true);
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/verify-password`, { password: facultyPassword }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsFacultyAuthenticated(true);
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    setIsRegLoading(true);

    // --- Client-side validation ---
    if (!/^A2\d{10}$/.test(studentData.collegeId)) {
      setRegError('Registration number must start with "A2" and be followed by 10 digits (e.g., A21234567890).');
      setIsRegLoading(false);
      return;
    }
    if (studentData.password !== studentData.confirmPassword) {
      setRegError('Passwords do not match.');
      setIsRegLoading(false);
      return;
    }
    if (studentData.phoneNumber && !/^\d{10}$/.test(studentData.phoneNumber)) {
      setRegError('Phone number must be exactly 10 digits.');
      setIsRegLoading(false);
      return;
    }
    // --- End validation ---

    try {
      const { confirmPassword, ...dataToSend } = studentData;

      const payload = {
        ...dataToSend,
        role: 'student',
        username: studentData.collegeId, // Set username to be the same as registration number
        department: studentData.department, // Use the department from the form
      };


      await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/register`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setRegSuccess(`Student "${studentData.name}" registered successfully! Their username is their registration number: ${studentData.collegeId}`);
      // Clear form
      // setStudentData({ name: '', collegeId: '', year: '', department: '', password: '', confirmPassword: '', email: '', phoneNumber: '' });
      onRegistrationSuccess(); // Notify parent component
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'An error occurred during registration.';
      if (errorMessage.includes('already exists')) {
        setRegError('This Registration Number is already in use. Please enter a unique one.');
      } else {
        setRegError(errorMessage);
      }
    } finally {
      setIsRegLoading(false);
    }
  };

  const handleStudentFormChange = (e) => {
    const { name, value } = e.target;
    setStudentData(prev => ({ ...prev, [name]: value }));
  };

  const handleRegisterAnother = () => {
    setRegSuccess('');
    setStudentData({ name: '', collegeId: '', year: '', department: '', password: '', confirmPassword: '', email: '', phoneNumber: '' });
  };

  // Render authentication step
  if (!isFacultyAuthenticated) {
    return (
      <div className="bg-white shadow-lg rounded-lg p-8 max-w-lg mx-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Confirm Your Identity</h2>
        <p className="text-gray-600 mb-6">To register a new student, please confirm your password.</p>
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {authError && <div className="p-3 bg-red-100 text-red-700 rounded-md">{authError}</div>}
          <div>
            <label htmlFor="facultyPassword" className="block text-sm font-medium text-gray-700">Your Password</label>
            <input
              type="password"
              id="facultyPassword"
              value={facultyPassword}
              onChange={(e) => setFacultyPassword(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={isAuthLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
          >
            {isAuthLoading ? 'Verifying...' : 'Confirm and Proceed'}
          </button>
        </form>
      </div>
    );
  }

  // Render registration form after authentication
  return (
    <div className="bg-white shadow-lg rounded-lg p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Register New Student</h2>
      {regSuccess ? (
        <div className="text-center">
          <div className="p-4 mb-4 bg-green-100 text-green-700 rounded-md">{regSuccess}</div>
          <button 
            onClick={handleRegisterAnother}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            Register Another Student
          </button>
        </div>
      ) : (
        <form onSubmit={handleRegistrationSubmit} className="space-y-6">
          {regError && <div className="p-3 bg-red-100 text-red-700 rounded-md">{regError}</div>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium">Full Name</label>
              <input name="name" value={studentData.name} onChange={handleStudentFormChange} required className="mt-1 p-2 w-full border rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium">Registration Number (also used as Username)</label>
              <input name="collegeId" value={studentData.collegeId} onChange={handleStudentFormChange} placeholder="e.g., A21234567890" required className="mt-1 p-2 w-full border rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium">Year</label>
              <input name="year" type="number" value={studentData.year} onChange={handleStudentFormChange} required className="mt-1 p-2 w-full border rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium">Department</label>
              <input name="department" value={studentData.department} onChange={handleStudentFormChange} required className="mt-1 p-2 w-full border rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium">Email Address</label>
              <input name="email" type="email" value={studentData.email} onChange={handleStudentFormChange} required className="mt-1 p-2 w-full border rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium">Phone Number (10 digits)</label>
              <input name="phoneNumber" value={studentData.phoneNumber} onChange={handleStudentFormChange} className="mt-1 p-2 w-full border rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium">Create Password</label>
              <input name="password" type="password" value={studentData.password} onChange={handleStudentFormChange} placeholder="Min. 6 characters" required className="mt-1 p-2 w-full border rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium">Confirm Password</label>
              <input name="confirmPassword" type="password" value={studentData.confirmPassword} onChange={handleStudentFormChange} required className="mt-1 p-2 w-full border rounded-md" />
            </div>
          </div>
          <button type="submit" disabled={isRegLoading} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
            {isRegLoading ? 'Registering...' : 'Register Student'}
          </button>
        </form>
      )}
    </div>
  );
};

const FacultyPortal = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const { token, userRole, logout } = useAuth();

  // State lifted up from FacultyDashboard
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingStudent, setEditingStudent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data);
    } catch (err) {
      setError('Failed to fetch students. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeSection === 'dashboard') {
      fetchStudents();
    }
  }, [token, activeSection]);

  const handleEditClick = (student) => {
    setEditingStudent({ ...student });
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
  };

  const handleUpdateStudent = async (updatedStudent) => {
    try {
      const response = await axios.put(`${process.env.REACT_APP_API_URL}/api/students/${updatedStudent._id}`, updatedStudent, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(students.map(s => s._id === updatedStudent._id ? response.data : s));
      handleModalClose();
    } catch (err) {
      console.error("Failed to update student:", err);
      alert('Failed to update student. Please try again.');
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student? This will permanently remove their profile and login access.')) {
      try {
        await axios.delete(`${process.env.REACT_APP_API_URL}/api/students/${studentId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStudents(students.filter(s => s._id !== studentId));
      } catch (err) {
        console.error("Failed to delete student:", err);
        const errorMessage = err.response?.data?.message || 'Failed to delete student.';
        alert(errorMessage);
      }
    }
  };

  const handleRegistrationSuccess = () => {
    fetchStudents(); // Re-fetch the student list, but stay on the registration page
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'profile':
        return <FacultyProfile />;
      case 'register':
        return <RegisterStudent onRegistrationSuccess={handleRegistrationSuccess} />;
      case 'dashboard':
      default:
        return <FacultyDashboard students={students} loading={loading} error={error} userRole={userRole} onEdit={handleEditClick} onDelete={handleDeleteStudent} />;
    }
  };

  const getNavButtonClass = (section) => {
    return `py-2 px-4 font-medium text-sm rounded-md transition-colors ${
      activeSection === section
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-gray-600 hover:bg-gray-200'
    }`;
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <div className="container mx-auto p-6">
        <header className="bg-white shadow-md rounded-lg p-4 mb-8">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveSection('dashboard')}
              className="text-xl font-bold text-gray-800 hover:text-blue-600 transition-colors"
            >
              Faculty Portal
            </button>
            {/* Horizontal Navigation */}
            <nav className="flex items-center space-x-2 border border-gray-200 rounded-lg p-1">
              <button
                onClick={() => setActiveSection('register')}
                className={getNavButtonClass('register')}
              >
                Register
              </button>
              <button
                onClick={() => setActiveSection('profile')}
                className={getNavButtonClass('profile')}
              >
                Profile
              </button>
              <button
                onClick={logout}
                className="py-2 px-4 font-medium text-sm rounded-md transition-colors text-gray-600 hover:bg-red-100 hover:text-red-700"
              >
                Log Out
              </button>
            </nav>
          </div>
        </header>

        {/* Main Content Area */}
        <main>
          {renderSection()}
          {isModalOpen && (
            <EditStudentModal
              student={editingStudent}
              onClose={handleModalClose}
              onSave={handleUpdateStudent}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default FacultyPortal;