import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function AdminLayout() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const checkAdmin = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        navigate('/login');
        return;
      }

      const profileRes = await axiosClient.get('/auth/user/profile');
      const userRole = profileRes.data?.data?.role || profileRes.data?.role;

      if (userRole?.toUpperCase() !== 'ADMIN') {
        alert('Tài khoản của bạn không có quyền truy cập trang quản trị (Yêu cầu ADMIN)!');
        navigate('/');
        return;
      }
      setLoading(false);
    } catch (err) {
      console.error("Lỗi xác thực quyền Admin:", err);
      if (err.response?.status === 401) {
        localStorage.removeItem('access_token');
        navigate('/login');
      } else if (err.response?.status === 403) {
        alert('Bạn không có quyền truy cập khu vực Quản trị!');
        navigate('/');
      } else {
        const detail = err.response?.data?.error || err.response?.data?.detail || err.message || 'Lỗi không xác định';
        setErrorMsg(`Không thể kết nối đến Backend qua API Gateway: ${detail}`);
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    checkAdmin();
  }, [navigate]);

  const navLinkClass = ({ isActive }) =>
    `flex items-center px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
      isActive
        ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
    }`;

  if (loading) return (
    <div className="flex flex-col h-screen items-center justify-center bg-slate-50 text-indigo-600 font-medium">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-3"></div>
      Đang kiểm tra quyền quản trị...
    </div>
  );

  if (errorMsg) return (
    <div className="flex flex-col h-screen items-center justify-center bg-slate-50 p-6 text-center">
      <div className="max-w-md bg-white p-8 rounded-2xl shadow-lg border border-red-100">
        <div className="text-4xl mb-3">⚠️</div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Lỗi Kết Nối Backend</h3>
        <p className="text-sm text-red-600 font-medium mb-6">{errorMsg}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={checkAdmin}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition cursor-pointer"
          >
            Thử lại
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-200 transition cursor-pointer"
          >
            Về Trang chủ
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10 shrink-0">
        {/* LOGO HEADER */}
        <div className="h-16 flex items-center px-6 border-b border-slate-100 shrink-0">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-3 shadow-md shadow-indigo-200">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="text-lg font-bold text-slate-800 tracking-tight">Hanne Admin</span>
        </div>

        {/* MENU QUẢN TRỊ */}
        <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
          {/* NHÓM 1: THỐNG KÊ */}
          <div>
            <div className="px-3 mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>📊</span>
              <span>Thống kê</span>
            </div>
            <div className="space-y-1">
              <NavLink to="/admin/dashboard" className={navLinkClass}>
                <span className="text-base mr-3">🏠</span>
                <span className="truncate">Dashboard</span>
              </NavLink>

              <NavLink to="/admin/statistics" className={navLinkClass}>
                <span className="text-base mr-3">👥</span>
                <span className="truncate">Người dùng</span>
              </NavLink>

             
              <NavLink to="/admin/leaderboardmanagement" className={navLinkClass}>
                <span className="text-base mr-3">🏆</span>
                <span className="truncate">Xếp hạng</span>
              </NavLink>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* NHÓM 2: QUẢN LÝ (3 CHỨC NĂNG CŨ) */}
          <div>
            <div className="px-3 mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>⚙️</span>
              <span>Quản lý</span>
            </div>
            <div className="space-y-1">
              <NavLink to="/admin/users" className={navLinkClass}>
                <span className="text-base mr-3">👤</span>
                <span className="truncate">Users</span>
              </NavLink>

              <NavLink to="/admin/content" className={navLinkClass}>
                <span className="text-base mr-3">📖</span>
                <span className="truncate">Nội dung</span>
              </NavLink>

              <NavLink to="/admin/exercises" className={navLinkClass}>
                <span className="text-base mr-3">🎮</span>
                <span className="truncate">Bài tập</span>
              </NavLink>
            </div>
          </div>
        </nav>

        {/* FOOTER BUTTON */}
        <div className="p-4 border-t border-slate-100 shrink-0">
          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition font-medium cursor-pointer text-sm"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Về Trang chủ
          </button>
        </div>
      </aside>

      {/* OUTLET CONTAINER */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}