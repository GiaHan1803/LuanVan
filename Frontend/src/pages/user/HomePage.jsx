import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function HomePage() {
  const [user, setUser] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    axiosClient.get('/auth/user/profile')
      .then((res) => {
        setUser(res.data.data);
      })
      .catch(() => {
        navigate('/login');
      });
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-pink-50 font-sans text-gray-800 flex flex-col">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-pink-100 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-xl">
            H
          </div>
          <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-400">
            Hanne English
          </span>
        </div>

        {/* User & Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center space-x-2 bg-pink-100/50 hover:bg-pink-100 border border-pink-200 px-4 py-2 rounded-full transition duration-200 cursor-pointer"
          >
            <div className="w-7 h-7 bg-pink-100 rounded-full flex items-center justify-center overflow-hidden border border-pink-200">
              {user?.avatar ? (
                <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-pink-500 text-xs font-bold">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </span>
              )}
            </div>
            <span className="text-sm font-medium text-pink-700">
              {user?.name || 'Đang tải...'}
            </span>
            <svg className={`w-4 h-4 text-pink-600 transition-transform ${showMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Menu Dropdown */}
          {showMenu && (
            <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-xl border border-pink-100 overflow-hidden py-1 animate-fade-in-down">
              <div className="px-4 py-3 border-b border-gray-50">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>

              {user?.role === 'ADMIN' && (
                <button
                  onClick={() => navigate('/admin')}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-600 flex items-center transition cursor-pointer"
                >
                  <span className="mr-2">🛡️</span> Quản trị Hệ thống
                </button>
              )}

              <button
                onClick={() => navigate('/profile')}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-600 flex items-center transition cursor-pointer"
              >
                <span className="mr-2">👤</span> Hồ sơ cá nhân
              </button>

              <div className="border-t border-gray-50 my-1"></div>

              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center transition cursor-pointer"
              >
                <span className="mr-2">🚪</span> Đăng xuất
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center">
        <section className="w-full max-w-5xl px-6 py-20 mt-8 text-center flex flex-col items-center">
          <span className="px-4 py-1.5 rounded-full bg-pink-100 text-pink-600 text-xs font-bold uppercase tracking-wider mb-6 inline-block shadow-sm">
            Nền tảng học tập thế hệ mới
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6 tracking-tight">
            Làm chủ Tiếng Anh cùng <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-400">
              Hanne English
            </span>
          </h1>
          <p className="text-lg text-gray-500 max-w-2xl mb-10 leading-relaxed">
            Hệ thống học tập được thiết kế tinh gọn, cá nhân hóa lộ trình giúp bạn tiếp thu từ vựng và ngữ pháp một cách tự nhiên và hiệu quả nhất.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate('/exercise/hub')}
              className="px-8 py-3.5 bg-pink-500 text-white font-semibold rounded-full shadow-lg hover:bg-pink-600 hover:shadow-pink-500/30 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              Bắt đầu hành trình
            </button>
            <button className="px-8 py-3.5 bg-white text-pink-600 font-semibold rounded-full shadow-sm border border-pink-200 hover:bg-pink-50 transition-all duration-200 cursor-pointer">
              Khám phá tính năng
            </button>
          </div>
        </section>

        <section className="w-full max-w-6xl px-6 py-12 pb-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-pink-50 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-pink-100 text-pink-500 rounded-xl flex items-center justify-center text-2xl mb-5">
              🎯
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">Lộ trình rõ ràng</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Các bài học được sắp xếp khoa học, từ cơ bản đến nâng cao, giúp bạn không bị lạc lối trong biển kiến thức.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-pink-50 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-pink-100 text-pink-500 rounded-xl flex items-center justify-center text-2xl mb-5">
              ⚡
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">Giao diện tối giản</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Tập trung 100% vào việc học với thiết kế loại bỏ hoàn toàn các yếu tố gây xao nhãng xung quanh.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-pink-50 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-pink-100 text-pink-500 rounded-xl flex items-center justify-center text-2xl mb-5">
              📈
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">Theo dõi tiến độ</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Thống kê chi tiết quá trình học tập giúp bạn duy trì động lực và biết chính xác mình đang ở đâu.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}