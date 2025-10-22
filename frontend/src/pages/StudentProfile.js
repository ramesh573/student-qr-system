import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import html2canvas from 'html2canvas';

const StudentProfile = () => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('details'); // 'details', 'qr', 'changePassword'
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [isPasswordChanging, setIsPasswordChanging] = useState(false);
  const navigate = useNavigate();
  const profileRef = useRef(null);
  const { token, logout } = useAuth();

  useEffect(() => {
    const fetchStudentProfile = async () => {
  
      try {
        const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/students/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStudent(response.data);
      } catch (err) {
        if (err.response && (err.response.status === 401 || err.response.status === 403)) {
          setError('Session expired. Please log in again.');
          logout(); // Use the logout function from context
        } else {
          setError('Failed to load profile. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStudentProfile();
  }, [token, logout]);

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
      setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' }); // Clear form
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setIsPasswordChanging(false);
    }
  };

  const downloadQRCode = () => {
    if (!student || !student.qrCode) return;

    const downloadLink = document.createElement('a');
    downloadLink.href = student.qrCode; // Use the data URL directly from the student object
    downloadLink.download = `qr-code-${student.collegeId}.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const downloadPDF = async () => {
    // This function will capture the 'My Details' section for the PDF
    if (activeSection !== 'details' || !profileRef.current) return;
    const input = profileRef.current;
    const canvas = await html2canvas(input);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`student-profile-${student.collegeId}.pdf`);
  };

  if (loading) return <div className="text-center mt-8">Loading...</div>;
  if (error) return <div className="text-red-600 text-center mt-8">{error}</div>;
  if (!student) return <div className="text-center mt-8">No profile found</div>;

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans">
      {/* Vertical Navigation */}
      <div className="w-64 bg-blue-800 text-white flex flex-col p-4">
        <h1 className="text-2xl font-bold mb-8 text-center">Student Portal</h1>
        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => setActiveSection('details')}
            className={`w-full text-left py-2.5 px-4 rounded transition duration-200 ${activeSection === 'details' ? 'bg-blue-900' : 'hover:bg-blue-700'}`}
          >
            My Details
          </button>
          <button
            onClick={() => setActiveSection('qr')}
            className={`w-full text-left py-2.5 px-4 rounded transition duration-200 ${activeSection === 'qr' ? 'bg-blue-900' : 'hover:bg-blue-700'}`}
          >
            My QR
          </button>
          <button
            onClick={() => setActiveSection('changePassword')}
            className={`w-full text-left py-2.5 px-4 rounded transition duration-200 ${activeSection === 'changePassword' ? 'bg-blue-900' : 'hover:bg-blue-700'}`}
          >
            Change Password
          </button>
        </nav>
        <div className="mt-auto">
          <button
            onClick={logout}
            className="w-full py-2.5 px-4 rounded transition duration-200 bg-blue-700 hover:bg-red-600 text-left"
          >
            Log Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeSection === 'details' && (
          <section id="details">
            <div ref={profileRef} className="bg-white shadow-lg rounded-lg p-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-6">My Details</h2>
              <div className="space-y-4 text-lg">
                <div>
                  <span className="font-semibold text-gray-600">Name: </span>
                  <span>{student.name}</span>
                </div>
                <div>
                  <span className="font-semibold text-gray-600">Registration Number: </span>
                  <span>{student.collegeId}</span>
                </div>
                <div>
                  <span className="font-semibold text-gray-600">Department: </span>
                  <span>{student.department}</span>
                </div>
                <div>
                  <span className="font-semibold text-gray-600">Year: </span>
                  <span>{student.year}</span>
                </div>
                <div>
                  <span className="font-semibold text-gray-600">Phone Number: </span>
                  <span>{student.phoneNumber || 'Not Provided'}</span>
                </div>
              </div>
              <div className="mt-8 text-right">
                <button
                  onClick={downloadPDF}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-lg transition duration-200"
                >
                  Save Details as PDF
                </button>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'qr' && (
          <section id="qr">
            <div className="bg-white shadow-lg rounded-lg p-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-6">My QR</h2>
              <div className="flex flex-col items-center">
                {/* The QR code is now generated directly from the student.qrCode data URL from the backend */}
                <img id="qr-code" src={student.qrCode} alt="Student QR Code" className="w-64 h-64 border-4 border-gray-200 p-1" />
                <button
                  onClick={downloadQRCode}
                  className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-lg transition duration-200"
                >
                  Save QR as PNG
                </button>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'changePassword' && (
          <section id="change-password">
            <div className="bg-white shadow-lg rounded-lg p-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-6">Change Your Password</h2>
              <form onSubmit={handleChangePassword} className="space-y-6">
                {passwordError && <div className="p-3 bg-red-100 text-red-700 rounded-md">{passwordError}</div>}
                {passwordSuccess && <div className="p-3 bg-green-100 text-green-700 rounded-md">{passwordSuccess}</div>}
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">Current Password</label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordFormChange}
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordFormChange}
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-gray-700">Confirm New Password</label>
                  <input
                    type="password"
                    id="confirmNewPassword"
                    name="confirmNewPassword"
                    value={passwordData.confirmNewPassword}
                    onChange={handlePasswordFormChange}
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={isPasswordChanging}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {isPasswordChanging ? (
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      'Update Password'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}

        {activeSection === null && (
          <div className="flex items-center justify-center h-full text-center">
            <p className="text-2xl text-gray-500">
              Welcome to your portal!
              <br />
              Please select an option from the menu to view your details.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentProfile;