import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const VerifyStudent = () => {
  const { collegeId } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!collegeId) {
      setError('No student ID provided.');
      setLoading(false);
      return;
    }

    const fetchStudentData = async () => {
      try {
        // Use the public backend endpoint to get student data
        const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/students/verify/${collegeId}`);
        setStudent(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not verify student.');
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [collegeId]);

  if (loading) {
    return <div className="text-center p-10">Loading verification details...</div>;
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-full max-w-md mx-auto bg-white shadow-2xl rounded-lg overflow-hidden">
        <div className={`p-6 ${student ? 'bg-green-500' : 'bg-red-500'}`}>
          <h2 className="text-2xl font-bold text-white text-center">
            {student ? 'Student Verified' : 'Verification Failed'}
          </h2>
        </div>
        <div className="p-8">
          {error && (
            <div className="text-center text-red-600 font-semibold">{error}</div>
          )}
          {student && (
            <div className="space-y-4 text-gray-700">
              <div className="flex justify-between">
                <span className="font-semibold">Name:</span>
                <span>{student.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Registration No:</span>
                <span>{student.collegeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Department:</span>
                <span>{student.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Year:</span>
                <span>{student.year}</span>
              </div>
            </div>
          )}
          </div>
      </div>
    </div>
  );
};

export default VerifyStudent;