import React, { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { Search } from 'lucide-react';
import AddUserModal from './components/AddUserModal';
import EditUserModal from './components/EditUserModal';
import Pagination from './components/Pagination';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Bộ lọc & Tìm kiếm
  const [searchKey, setSearchKey] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/auth/admin/users');
      setUsers(res.data.data || res.data || []);
    } catch (err) {
      setError('Khởi tạo danh sách người dùng thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (msg, isError = false) => {
    if (isError) {
      setError(msg);
      setTimeout(() => setError(''), 3000);
    } else {
      setMessage(msg);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleOpenEditModal = (u) => {
    setSelectedUser(u);
    setShowEditModal(true);
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa người dùng "${name}"? Hành động này không thể hoàn tác.`)) return;
    try {
      await axiosClient.delete(`/auth/admin/users/${id}`);
      showNotification(`Đã xóa người dùng ${name} thành công!`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Xóa thất bại!');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await axiosClient.put(`/auth/admin/users/${id}/toggle-status`);
      fetchUsers();
    } catch (err) {
      alert('Thay đổi trạng thái thất bại!');
    }
  };

  // Lọc danh sách người dùng
  const filteredUsers = users.filter((u) => {
    if (roleFilter) {
      const userRole = (u.role || 'USER').toUpperCase();
      if (userRole !== roleFilter) return false;
    }

    if (statusFilter === 'active' && u.is_active === false) return false;
    if (statusFilter === 'inactive' && u.is_active !== false) return false;

    if (searchKey.trim()) {
      const lower = searchKey.trim().toLowerCase();
      const matchName = (u.name || '').toLowerCase().includes(lower);
      const matchEmail = (u.email || '').toLowerCase().includes(lower);
      const matchUsername = (u.username || '').toLowerCase().includes(lower);
      if (!matchName && !matchEmail && !matchUsername) return false;
    }

    return true;
  });

  // Về trang 1 khi thay đổi bộ lọc hoặc số mục/trang
  useEffect(() => {
    setCurrentPage(1);
  }, [searchKey, roleFilter, statusFilter, pageSize]);

  // Tự lùi trang nếu xóa hết mục ở trang cuối
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [filteredUsers.length, pageSize, currentPage]);

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý Người dùng</h2>
          <p className="text-sm text-slate-500 mt-1">Giám sát, phân quyền và quản lý tài khoản trên hệ thống</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition cursor-pointer shadow-sm shadow-indigo-200"
        >
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Thêm tài khoản
        </button>
      </div>

      {message && <div className="p-4 bg-emerald-50 text-emerald-700 font-medium rounded-xl border border-emerald-100 flex items-center">{message}</div>}
      {error && <div className="p-4 bg-rose-50 text-rose-700 font-medium rounded-xl border border-rose-100 flex items-center">{error}</div>}

      {/* Thanh tìm kiếm & lọc vai trò / trạng thái */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-3 items-center">
        <div className="flex-1 w-full relative">
          <input
            type="text"
            placeholder="Tìm theo họ tên, email hoặc tên tài khoản..."
            value={searchKey}
            onChange={(e) => setSearchKey(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-400 outline-none transition-all"
          />
          <Search className="absolute left-3.5 top-2.5 text-slate-400 w-4 h-4" />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-full md:w-44 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 cursor-pointer outline-none"
        >
          <option value="">-- Tất cả vai trò --</option>
          <option value="ADMIN">ADMIN</option>
          <option value="USER">USER</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-48 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 cursor-pointer outline-none"
        >
          <option value="">-- Tất cả trạng thái --</option>
          <option value="active">Hoạt động</option>
          <option value="inactive">Đã khóa</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h2 className="font-bold text-slate-700">
            Danh Sách Tài Khoản{' '}
            <span className="text-slate-400 font-normal">
              ({filteredUsers.length}
              {filteredUsers.length !== users.length ? ` / ${users.length}` : ''})
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 font-medium animate-pulse">
            Đang tải danh sách tài khoản...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
            <Search className="w-7 h-7 text-slate-300" />
            Không tìm thấy tài khoản nào phù hợp.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Họ & Tên</th>
                  <th className="px-6 py-4">Tài khoản</th>
                  <th className="px-6 py-4">Vai Trò</th>
                  <th className="px-6 py-4">Trạng Thái</th>
                  <th className="px-6 py-4 text-center">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {paginatedUsers.map((u) => {
                  const userId = u.id || u._id;
                  const isAdmin = u.role?.toUpperCase() === 'ADMIN';
                  return (
                    <tr key={userId} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4 font-mono text-xs text-slate-400">{String(userId).slice(-6)}</td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">{u.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{u.email}</div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-600">@{u.username}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          isAdmin ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {u.role || 'USER'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {isAdmin ? (
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold opacity-70 cursor-not-allowed ${
                              u.is_active !== false ? 'bg-emerald-50/50 text-emerald-600' : 'bg-rose-50/50 text-rose-600'
                            }`}
                            title="Không thể thay đổi trạng thái Quản trị viên"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${u.is_active !== false ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                            {u.is_active !== false ? 'Hoạt động' : 'Đã khóa'}
                          </span>
                        ) : (
                          <button
                            onClick={() => handleToggleStatus(userId)}
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                              u.is_active !== false
                                ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${u.is_active !== false ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                            {u.is_active !== false ? 'Hoạt động' : 'Đã khóa'}
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {!isAdmin ? (
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => handleOpenEditModal(u)}
                              className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
                              title="Sửa tài khoản"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteUser(userId, u.name)}
                              className="p-2 text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors cursor-pointer"
                              title="Xóa tài khoản"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-slate-300 italic">Bảo vệ</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Thanh phân trang */}
      <Pagination
        currentPage={currentPage}
        totalItems={filteredUsers.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
        itemLabel="tài khoản"
      />

      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onSuccess={(msg) => {
            setShowAddModal(false);
            showNotification(msg);
            fetchUsers();
          }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}

      {showEditModal && (
        <EditUserModal
          userData={selectedUser}
          onClose={() => setShowEditModal(false)}
          onSuccess={(msg) => {
            setShowEditModal(false);
            showNotification(msg);
            fetchUsers();
          }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}
    </div>
  );
}