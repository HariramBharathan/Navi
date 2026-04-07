import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import StudentDashboard from './StudentDashboard';
import AdminDashboard from './AdminDashboard';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        {/* Support old URLs if accessed directly by adding their exact html suffixes */}
        <Route path="/login.html" element={<Navigate to="/login" />} />
        <Route path="/student.html" element={<Navigate to="/student" />} />
        <Route path="/admin.html" element={<Navigate to="/admin" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
