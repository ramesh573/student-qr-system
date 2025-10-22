import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('department');
    navigate('/');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="text-xl font-bold">
              Student QR System
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            {!isAuthenticated ? (
              <div className="flex items-center space-x-6">
                
                <Link 
                  to="/login" 
                  className="hover:text-blue-200 py-2 px-4 rounded-md transition-colors"
                >
                  Student Portal
                </Link>
                <Link 
                  to="/faculty-login" 
                  className="bg-white text-blue-600 hover:bg-blue-50 py-2 px-4 rounded-md transition-colors"
                >
                  Faculty Portal
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-6">
                {userRole === 'student' ? (
                  <>
                    <Link to="/profile" className="hover:text-blue-200">
                      My Profile
                    </Link>
                    <div className="text-sm bg-blue-500 px-3 py-1 rounded">
                      Student
                    </div>
                  </>
                ) : (
                  <>
                    <Link to="/faculty-portal" className="hover:text-blue-200">
                      Dashboard
                    </Link>
                    <div className="text-sm bg-green-500 px-3 py-1 rounded">
                      {userRole === 'admin' ? 'Admin' : 'Faculty'}
                    </div>
                  </>
                )}
                <button
                  onClick={handleLogout}
                  className="bg-blue-700 hover:bg-blue-800 text-white py-2 px-4 rounded-md transition-colors"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;