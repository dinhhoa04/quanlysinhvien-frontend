import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

function Layout() {
  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f6f9' }}>
      {/* Cột trái: Menu cố định */}
      <Sidebar />
      
      {/* Cột phải: Nội dung thay đổi theo từng trang */}
      <div className="flex-grow-1 p-4">
        <Outlet /> 
      </div>
    </div>
  );
}

export default Layout;