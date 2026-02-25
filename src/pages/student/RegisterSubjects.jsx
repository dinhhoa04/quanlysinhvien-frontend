import React, { useState, useEffect } from 'react';
import axios from 'axios';

function RegisterSubjects() {
  const [classes, setClasses] = useState([]);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [semester, setSemester] = useState('HK1-2026'); // Mặc định học kỳ
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  // HÀM: TẢI THÔNG TIN SINH VIÊN VÀ DANH SÁCH LỚP HỌC
  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      // 1. Tự động lấy ID của Sinh viên đang đăng nhập (Giống hệt trang Bảng điểm)
      const profileRes = await axios.get('http://localhost:8080/api/v1/auth/profile', config);
      const profileData = profileRes.data.data || profileRes.data;
      
      const studentsRes = await axios.get('http://localhost:8080/api/v1/students', config);
      const studentsList = studentsRes.data.data || studentsRes.data;

      const matchedStudent = studentsList.find(s => 
        s.studentCode === profileData.username || 
        s.email === profileData.email ||
        s.user_id === profileData.id
      );

      if (matchedStudent) {
        setCurrentStudent(matchedStudent);
      }

      // 2. Lấy danh sách toàn bộ Lớp học đang mở
      const classesRes = await axios.get('http://localhost:8080/api/v1/classes', config);
      setClasses(classesRes.data.data || classesRes.data);

    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  // HÀM: XỬ LÝ KHI BẤM NÚT "ĐĂNG KÝ"
  const handleRegister = async (classItem) => {
    if (!currentStudent) {
      alert("❌ Lỗi: Không xác định được hồ sơ Sinh viên của bạn!");
      return;
    }
    if (!semester.trim()) {
      alert("⚠️ Vui lòng nhập Học kỳ bạn muốn đăng ký!");
      return;
    }

    if (window.confirm(`Bạn có chắc chắn muốn đăng ký lớp: ${classItem.name}?`)) {
      try {
        const token = localStorage.getItem('token');
        
        // Gói hàng gửi xuống Backend (Khớp 100% với DTO)
        const payload = {
          studentId: currentStudent.id,
          classId: classItem.id,
          semester: semester,
          score: null // Đăng ký mới thì điểm luôn luôn trống
        };

        await axios.post('http://localhost:8080/api/v1/enrollments', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });

        alert("🎉 Đăng ký thành công! Hãy vào trang 'Kết quả học tập' để kiểm tra.");
      } catch (error) {
        console.error("Lỗi đăng ký:", error);
        // Lỗi này thường do Backend ném ra khi sinh viên đã đăng ký lớp này rồi
        alert("❌ Đăng ký thất bại! Có thể bạn đã đăng ký lớp học này từ trước rồi.");
      }
    }
  };

  return (
    <div className="card shadow-sm p-4" style={{ borderRadius: '15px', borderTop: '5px solid #0d6efd' }}>
      <div className="mb-4">
        <h3 className="text-primary fw-bold mb-0">📝 Đăng Ký Học Phần</h3>
        <p className="text-muted">
          {currentStudent 
            ? `Xin chào ${currentStudent.fullName} (${currentStudent.studentCode}). Vui lòng chọn lớp học để đăng ký.` 
            : 'Đang tải thông tin của bạn...'}
        </p>
      </div>

      {/* KHU VỰC CHỌN HỌC KỲ */}
      <div className="row mb-4">
        <div className="col-md-4">
          <label className="fw-bold mb-2 text-dark">Học kỳ đăng ký:</label>
          <input 
            type="text" 
            className="form-control border-primary shadow-sm" 
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            placeholder="Ví dụ: HK1-2026"
          />
        </div>
      </div>

      {/* BẢNG DANH SÁCH LỚP HỌC */}
      <div className="table-responsive">
        {loading ? (
          <div className="text-center py-5"><span className="spinner-border text-primary"></span></div>
        ) : (
          <table className="table table-hover table-bordered align-middle shadow-sm">
            <thead className="table-primary border-primary text-dark">
              <tr>
                <th className="text-center">ID</th>
                <th>Tên Lớp (Mã Lớp)</th>
                <th>Môn học</th>
                <th>Giảng viên phụ trách</th>
                <th className="text-center">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {classes.length > 0 ? (
                classes.map((cls) => (
                  <tr key={cls.id}>
                    <td className="text-center fw-bold">{cls.id}</td>
                    <td className="fw-bold text-primary">{cls.name}</td>
                    <td className="text-danger fw-bold">{cls.subjectName}</td>
                    <td className="text-success">{cls.teacherName}</td>
                    <td className="text-center">
                      <button 
                        className="btn btn-sm btn-primary fw-bold shadow-sm"
                        onClick={() => handleRegister(cls)}
                      >
                        ➕ Đăng ký ngay
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-muted fw-bold">
                    🚀 Hiện tại nhà trường chưa mở lớp học nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default RegisterSubjects;