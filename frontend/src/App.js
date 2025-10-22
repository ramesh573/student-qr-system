import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './pages/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import FacultyLogin from './pages/FacultyLogin';
import StudentProfile from './pages/StudentProfile';
import ProtectedRoute from './pages/ProtectedRoute'; // Import the new component
import FacultyPortal from './pages/FacultyPortal';
import VerifyStudent from './pages/VerifyStudent';
import Register from './pages/Register';

function App() {
  return (
    // AuthProvider wraps the entire application, making the auth context
    // available to all routes and their components.
    <Router>
      <AuthProvider>
        <div className="App">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/faculty-login" element={<FacultyLogin />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/profile" element={<StudentProfile />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={['faculty', 'admin']} />}>
              <Route path="/faculty-portal" element={<FacultyPortal />} />
            </Route>

            <Route path="/verify/:collegeId" element={<VerifyStudent />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;