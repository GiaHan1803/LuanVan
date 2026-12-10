import React, { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import AddVocabModal from './components/AddVocabModal';
import EditVocabModal from './components/EditVocabModal';

export default function VocabularyManagement() {
  const [vocabList, setVocabList] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [searchKey, setSearchKey] = useState('');
  const [selectedLessonFilter, setSelectedLessonFilter] = useState('');

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedVocab, setSelectedVocab] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Lấy bài học (Thử lấy tổng hoặc lấy theo chủ đề)
      let lessonsData = [];
      try {
        const lessonsRes = await axiosClient.get('/learning/baihoc');
        lessonsData = lessonsRes.data || [];
      } catch (e) {
        // Fallback qua chủ đề
        try {
          const topicsRes = await axiosClient.get('/learning/chude');
          const topics = topicsRes.data || [];
          await Promise.all(
            topics.map(async (t) => {
              try {
                const res = await axiosClient.get(`/learning/baihoc/chude/${t.id}`);
                if (Array.isArray(res.data)) lessonsData.push(...res.data);
              } catch (_) {}
            })
          );
        } catch (_) {}
      }
      setLessons(lessonsData);

      // 2. Lấy toàn bộ từ vựng
      try {
        const vocabRes = await axiosClient.get('/learning/tuvung');
        setVocabList(vocabRes.data || []);
      } catch (e) {
        // Fallback: Lấy từ vựng theo từng bài học
        console.warn("Endpoint /learning/tuvung chưa có, fallback lấy theo bài học...");
        const allVocab = [];
        await Promise.all(
          lessonsData.map(async (les) => {
            try {
              const res = await axiosClient.get(`/learning/tuvung/baihoc/${les.id}`);
              if (Array.isArray(res.data)) allVocab.push(...res.data);
            } catch (_) {}
          })
        );
        setVocabList(allVocab);
      }

      setLoading(false);
    } catch (err) {
      console.error("Lỗi tải dữ liệu từ vựng:", err);
      const detail = err.response?.data?.error || err.response?.data?.detail || err.message || '';
      setError(`Không thể kết nối đến API Gateway (cổng 9000). Vui lòng đảm bảo Gateway và backend services đã được khởi động! (${detail})`);
      setLoading(false);
    }
  };

  const showNotification = (msg, isErr = false) => {
    if (isErr) {
      setError(msg);
      setTimeout(() => setError(''), 3500);
    } else {
      setMessage(msg);
      setTimeout(() => setMessage(''), 3500);
    }
  };

  const handleOpenEdit = (item) => {
    setSelectedVocab(item);
    setShowEditModal(true);
  };

  const handleDeleteVocab = async (id, word) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa từ vựng "${word}"?`)) return;
    try {
      await axiosClient.delete(`/learning/tuvung/${id}`);
      showNotification(`Đã xóa từ vựng "${word}" thành công!`);
      setVocabList(vocabList.filter(item => item.id !== id));
    } catch (err) {
      console.error("Lỗi xóa từ vựng:", err);
      showNotification('Xóa từ vựng thất bại!', true);
    }
  };

  const refreshList = async () => {
    try {
      const res = await axiosClient.get('/learning/tuvung');
      setVocabList(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  // Lọc từ vựng theo bài học và từ khóa tìm kiếm
  const filteredVocab = vocabList.filter(item => {
    const matchLesson = selectedLessonFilter ? String(item.id_baihoc) === String(selectedLessonFilter) : true;
    const matchSearch = searchKey 
      ? item.tiengAnh.toLowerCase().includes(searchKey.toLowerCase()) || 
        item.tiengViet.toLowerCase().includes(searchKey.toLowerCase())
      : true;
    return matchLesson && matchSearch;
  });

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <span>🔤</span> Quản lý Từ vựng (Vocabulary)
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Quản trị kho từ vựng, phiên âm IPA, ví dụ minh họa và liên kết bài học
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center px-5 py-2.5 bg-pink-600 text-white text-sm font-semibold rounded-xl hover:bg-pink-700 transition cursor-pointer shadow-sm shadow-pink-200"
        >
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Thêm Từ Mới
        </button>
      </div>

      {/* Thông báo */}
      {message && <div className="p-4 bg-emerald-50 text-emerald-700 font-medium rounded-xl border border-emerald-100 flex items-center">✓ {message}</div>}
      {error && <div className="p-4 bg-rose-50 text-rose-700 font-medium rounded-xl border border-rose-100 flex items-center">✕ {error}</div>}

      {/* Bộ lọc & Tìm kiếm */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex-1 w-full md:w-auto relative">
          <input
            type="text"
            placeholder="Tìm theo tiếng Anh hoặc tiếng Việt..."
            value={searchKey}
            onChange={(e) => setSearchKey(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-400"
          />
          <span className="absolute left-3.5 top-2.5 text-slate-400 text-sm">🔍</span>
        </div>

        <div className="w-full md:w-72">
          <select
            value={selectedLessonFilter}
            onChange={(e) => setSelectedLessonFilter(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 cursor-pointer"
          >
            <option value="">-- Tất cả bài học ({lessons.length}) --</option>
            {lessons.map(les => (
              <option key={les.id} value={les.id}>
                Bài #{les.id}: {les.tieu_de}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bảng dữ liệu Từ vựng */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-bold text-slate-700">
            Danh Sách Từ Vựng <span className="text-slate-400 font-normal">({filteredVocab.length} từ)</span>
          </h3>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 font-medium animate-pulse">
            Đang tải dữ liệu từ vựng từ Backend...
          </div>
        ) : filteredVocab.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            Không tìm thấy từ vựng nào phù hợp. Hãy bấm "Thêm Từ Mới" để bắt đầu!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Từ vựng (Tiếng Anh)</th>
                  <th className="px-6 py-4">Phiên âm</th>
                  <th className="px-6 py-4">Nghĩa Tiếng Việt</th>
                  <th className="px-6 py-4">Thuộc Bài Học</th>
                  <th className="px-6 py-4">Hình ảnh</th>
                  <th className="px-6 py-4 text-center">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVocab.map((v) => {
                  const lessonObj = lessons.find(l => l.id === v.id_baihoc);
                  return (
                    <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800 text-base">{v.tiengAnh}</div>
                        {v.viDu_tiengAnh && (
                          <div className="text-xs text-slate-400 mt-1 italic">VD: {v.viDu_tiengAnh}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 font-mono text-pink-600 font-medium">
                        {v.phienAm || '—'}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-700">
                        {v.tiengViet}
                        {v.dichNghia_tiengViet && (
                          <div className="text-xs text-slate-400 font-normal mt-0.5">{v.dichNghia_tiengViet}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-pink-50 text-pink-700 text-xs font-semibold rounded-full border border-pink-100">
                          {lessonObj ? lessonObj.tieu_de : `Bài #${v.id_baihoc}`}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {v.hinhAnh_path ? (
                          <img 
                            src={v.hinhAnh_path} 
                            alt={v.tiengAnh} 
                            className="w-10 h-10 object-cover rounded-lg border border-slate-200"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        ) : (
                          <span className="text-slate-300 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleOpenEdit(v)}
                            className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition cursor-pointer"
                            title="Sửa từ vựng"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteVocab(v.id, v.tiengAnh)}
                            className="p-2 text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition cursor-pointer"
                            title="Xóa từ vựng"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Component Modal Thêm Từ Vựng */}
      {showAddModal && (
        <AddVocabModal
          lessons={lessons}
          onClose={() => setShowAddModal(false)}
          onSuccess={(msg) => {
            setShowAddModal(false);
            showNotification(msg);
            refreshList();
          }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}

      {/* Component Modal Sửa Từ Vựng */}
      {showEditModal && selectedVocab && (
        <EditVocabModal
          vocabItem={selectedVocab}
          lessons={lessons}
          onClose={() => setShowEditModal(false)}
          onSuccess={(msg) => {
            setShowEditModal(false);
            showNotification(msg);
            refreshList();
          }}
          onError={(msg) => showNotification(msg, true)}
        />
      )}

    </div>
  );
}