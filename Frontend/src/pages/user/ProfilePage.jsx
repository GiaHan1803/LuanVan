import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function ProfilePage() {
  const [profile, setProfile] = useState({ name: '', username: '', email: '', role: '' });
  const [learningStats, setLearningStats] = useState({ completed: 0 });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdMessage, setPwdMessage] = useState('');
  const [pwdError, setPwdError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axiosClient.get('/auth/user/profile');
      setProfile(res.data.data);
      try {
        const progressRes = await axiosClient.get('/learning/tiendo/me');
        const doneCount = (progressRes.data || []).filter(p => p.trang_thai_hoan_thanh).length;
        setLearningStats({ completed: doneCount });
      } catch (_) { }
      setLoading(false);
    } catch (err) {
      setError('Phiên đăng nhập hết hạn hoặc chưa đăng nhập.');
      setLoading(false);
      setTimeout(() => { navigate('/login'); }, 1500);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await axiosClient.put('/auth/user/profile', {
        name: profile.name,
      });
      setMessage('Cập nhật thông tin thành công!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Cập nhật thất bại.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMessage('');
    setPwdError('');
    try {
      await axiosClient.put('/auth/user/change-password', {
        old_password: oldPassword,
        new_password: newPassword
      });
      setPwdMessage('Đổi mật khẩu thành công!');
      setOldPassword('');
      setNewPassword('');
      setTimeout(() => setPwdMessage(''), 3000);
    } catch (err) {
      setPwdError(err.response?.data?.detail || 'Đổi mật khẩu thất bại.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    navigate('/login');
  };

  if (loading) return (
    <div className="min-h-screen bg-pink-50 flex items-center justify-center">
      <div className="text-pink-500 font-medium animate-pulse">Đang tải dữ liệu...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-pink-50 font-sans text-gray-800 py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Navigation & Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-pink-600 hover:text-pink-700 font-medium transition cursor-pointer"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Quay lại Trang chủ
          </button>
        </div>

        {/* Layout chia 2 cột */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Cột trái: Avatar & Thông tin cơ bản */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-sm border border-pink-100 p-8 flex flex-col items-center text-center sticky top-10">
              <div className="w-28 h-28 rounded-full bg-pink-50 flex items-center justify-center shadow-lg shadow-pink-200 mb-5 overflow-hidden border-4 border-white">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="avatar" className="w-full h-full object-cover hover:scale-110 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-pink-500 to-rose-400 text-white flex items-center justify-center text-5xl font-extrabold">
                    {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-1">{profile.name || 'Người dùng'}</h2>
              <p className="text-gray-500 text-sm mb-5">@{profile.username || 'username'}</p>

              <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${profile.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-pink-100 text-pink-600'
                }`}>
                {profile.role || 'USER'}
              </span>

              {/* Thống kê tiến độ từ Module Learning */}
              <div className="w-full mt-6 pt-6 border-t border-slate-100 flex flex-col items-center gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tiến Độ Học Tập</span>
                <div className="text-3xl font-black text-pink-600 mt-1">
                  {learningStats.completed}
                  <span className="text-xs font-bold text-slate-400 ml-1.5">bài xong</span>
                </div>
                <button
                  onClick={() => navigate('/exercise/hub')}
                  className="mt-3 w-full py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bold text-xs rounded-xl transition shadow-sm cursor-pointer border-none flex items-center justify-center gap-1.5"
                >
                  <span>✨</span> Vào Hub Học Tập →
                </button>
              </div>
            </div>
          </div>

          {/* Cột phải: Các form nhập liệu */}
          <div className="lg:col-span-2 space-y-8">

            {/* Form Cập nhật thông tin */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-pink-100 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-pink-400 to-rose-400"></div>
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                ✏️ Thông Tin Cá Nhân
              </h2>

              {message && <div className="mb-6 p-4 bg-green-50 text-green-700 text-sm font-medium rounded-xl border border-green-100">{message}</div>}
              {error && <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm font-medium rounded-xl border border-red-100">{error}</div>}

              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-600 mb-1.5">Họ và tên</label>
                    <input
                      type="text"
                      value={profile.name || ''}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                      Username <span className="text-xs font-normal text-gray-400">(không thể thay đổi)</span>
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={profile.username || ''}
                      className="w-full px-4 py-3 bg-gray-100 text-gray-500 border border-gray-200 rounded-xl cursor-not-allowed select-none focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                      Email <span className="text-xs font-normal text-gray-400">(không thể thay đổi)</span>
                    </label>
                    <input
                      type="email"
                      readOnly
                      value={profile.email || ''}
                      className="w-full px-4 py-3 bg-gray-100 text-gray-500 border border-gray-200 rounded-xl cursor-not-allowed select-none focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 shadow-lg shadow-pink-200 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    Lưu Thay Đổi
                  </button>
                </div>
              </form>
            </div>

            {/* Form Đổi mật khẩu */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                🔒 Đổi Mật Khẩu
              </h2>

              {pwdMessage && <div className="mb-6 p-4 bg-green-50 text-green-700 text-sm font-medium rounded-xl border border-green-100">{pwdMessage}</div>}
              {pwdError && <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm font-medium rounded-xl border border-red-100">{pwdError}</div>}

              <form onSubmit={handleChangePassword} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">Mật khẩu hiện tại</label>
                  <input
                    type="password"
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">Mật khẩu mới (tối thiểu 6 ký tự)</label>
                  <input
                    type="password"
                    required
                    minLength="6"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition"
                  />
                </div>
                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3 bg-gray-800 text-white font-semibold rounded-xl hover:bg-gray-900 shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    Xác Nhận Đổi
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}