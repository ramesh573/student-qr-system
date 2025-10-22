import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext'; // Assuming AuthContext is in the same folder

const Home = () => {
  const { isAuthenticated, userRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    if (userRole === 'student') {
      navigate('/profile');
    } else if (userRole === 'faculty' || userRole === 'admin') {
      navigate('/faculty-portal');
    }
  }, [isAuthenticated, userRole, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-blue-600 mb-4">
            Student QR Identification System
          </h1>
          <p className="text-xl text-gray-600">
            Secure, Quick, and Easy Student Verification
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-blue-500 text-3xl mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-center mb-2">Generate QR ID</h3>
            <p className="text-gray-600 text-center">
              Get your unique QR code containing your student information for quick identification
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-blue-500 text-3xl mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-center mb-2">Secure Verification</h3>
            <p className="text-gray-600 text-center">
              Your QR code is encrypted and can only be verified by authorized personnel
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-blue-500 text-3xl mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-center mb-2">Easy Access</h3>
            <p className="text-gray-600 text-center">
              Access your digital ID anytime, anywhere on your mobile device
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <h2 className="text-2xl font-bold text-center mb-6">How It Works</h2>
          <div className="space-y-4">
            <div className="flex items-start">
              <span className="flex-shrink-0 flex items-center justify-center bg-blue-500 rounded-full w-8 h-8 text-white font-bold mr-4">1</span>
              <p className="text-gray-700">Login with your student credentials to access your profile</p>
            </div>
            <div className="flex items-start">
              <span className="flex-shrink-0 flex items-center justify-center bg-blue-500 rounded-full w-8 h-8 text-white font-bold mr-4">2</span>
              <p className="text-gray-700">View your personalized QR code containing your student information</p>
            </div>
            <div className="flex items-start">
              <span className="flex-shrink-0 flex items-center justify-center bg-blue-500 rounded-full w-8 h-8 text-white font-bold mr-4">3</span>
              <p className="text-gray-700">Download or display your QR code for verification when needed</p>
            </div>
            <div className="flex items-start">
              <span className="flex-shrink-0 flex items-center justify-center bg-blue-500 rounded-full w-8 h-8 text-white font-bold mr-4">4</span>
              <p className="text-gray-700">Authorized staff can scan your QR code to verify your identity instantly</p>
            </div>
          </div>
        </div>

        {!isAuthenticated ? (
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-center mb-4">Login Information</h2>
            <div className="space-y-4 text-center">
              <p className="text-gray-600">
                Access your QR identification profile by logging in with your credentials:
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="border rounded-lg p-6 bg-gray-50">
                  <h3 className="font-semibold mb-2 text-lg">For Students</h3>
                  <p className="text-gray-600 mb-4">Use your College ID / Registration Number to log in.</p>
                  <Link
                    to="/login"
                    className="inline-block px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors w-full text-center"
                  >
                    Student Login
                  </Link>
                </div>
                
                <div className="border rounded-lg p-6 bg-gray-50">
                  <h3 className="font-semibold mb-2 text-lg">For Faculty & Admin</h3>
                  <p className="text-gray-600 mb-4">Access the student management dashboard</p>
                  <Link
                    to="/faculty-login"
                    className="inline-block px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors w-full text-center"
                  >
                    Faculty Login
                  </Link>
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-6 text-center">
                Contact your department administrator if you have trouble accessing your account
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Home;