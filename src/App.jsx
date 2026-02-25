import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Departments from './pages/Departments';
import Teachers from './pages/Teachers';
import Students from './pages/Students';
import Subjects from './pages/Subjects';
import ProtectedRoute from './components/ProtectedRoute';
import Enrollments from './pages/Enrollments'; // Thêm dòng này vào cụm import
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import MyClasses from './pages/teacher/MyClasses';
import Grading from './pages/teacher/Grading';
import Profile from './pages/common/Profile';
import MyGrades from './pages/student/MyGrades';
import RegisterSubjects from './pages/student/RegisterSubjects';
import Classes from './pages/Classes';
import Layout from './components/Layout'; // Import Layout vừa tạo

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* --- KHU VỰC CẦN BẢO VỆ & DÙNG LAYOUT CHUNG --- */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          {/* Tự động chuyển hướng từ gốc (/) sang (/dashboard) */}
          <Route index element={<Navigate to="/dashboard" replace />} />
          
          {/* Các trang con: Sẽ được nhét vào chỗ <Outlet /> của Layout */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="departments" element={<Departments />} />
          <Route path="teachers" element={<Teachers />} />
          <Route path="students" element={<Students />} />
          <Route path="subjects" element={<Subjects />} />
          <Route path="enrollments" element={<Enrollments />} />
          <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/my-classes" element={<MyClasses />} />
          <Route path="/grading" element={<Grading />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/my-grades" element={<MyGrades />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/register-subjects" element={<RegisterSubjects />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;