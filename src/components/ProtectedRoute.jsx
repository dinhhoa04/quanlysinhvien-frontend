import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
  // 1. Lục tìm chìa khóa (Token) trong két sắt của trình duyệt
  const token = localStorage.getItem('token');

  // 2. Kiểm tra: Nếu KHÔNG CÓ chìa khóa
  if (!token) {
    // Ngay lập tức bế cổ ném ra ngoài trang Login, không cho xem gì hết
    // replace = true giúp xóa lịch sử để người dùng không bấm nút "Back" quay lại được
    return <Navigate to="/login" replace />;
  }

  // 3. Nếu CÓ chìa khóa: Mở rào chắn, cho phép hiển thị nội dung bên trong (children)
  return children;
}

export default ProtectedRoute;