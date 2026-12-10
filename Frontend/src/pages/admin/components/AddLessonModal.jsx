import React, { useState } from 'react';
import axiosClient from '../../../api/axiosClient';

export default function AddLessonModal({ topics, onClose, onSuccess, onError }) {
  const [lessonData, setLessonData] = useState({
    id_chude: topics.length > 0 ? topics[0].id : '',
    tieu_de: '',
    loai_bai_hoc: 'tu_vung',
    mo_ta: '',
    logo: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!lessonData.id_chude) {
      alert('Vui lòng chọn chủ đề!');
      return;
    }

    const payload = {
      id_chude: parseInt(lessonData.id_chude),
      tieu_de: lessonData.tieu_de.trim(),
      loai_bai_hoc: lessonData.loai_bai_hoc,
      mo_ta: lessonData.mo_ta ? lessonData.mo_ta.trim() : null,
      logo: lessonData.logo ? lessonData.logo.trim() : null
    };

    try {
      await axiosClient.post('/learning/baihoc', payload);
      onSuccess(`Đã tạo bài học "${payload.tieu_de}" thành công!`);
    } catch (err) {
      console.error("Lỗi tạo bài học:", err);
      onError(err.response?.data?.detail || 'Tạo bài học thất bại!');
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Thêm Bài Học Mới</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Chủ đề trực thuộc *
            </label>
            <select
              required
              value={lessonData.id_chude}
              onChange={(e) => setLessonData({ ...lessonData, id_chude: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
            >
              <option value="">-- Chọn chủ đề --</option>
              {topics.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Tiêu đề bài học *
            </label>
            <input
              type="text"
              required
              placeholder="ví dụ: Động vật biển, Các thì cơ bản..."
              value={lessonData.tieu_de}
              onChange={(e) => setLessonData({ ...lessonData, tieu_de: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Loại nội dung bài học
            </label>
            <select
              value={lessonData.loai_bai_hoc}
              onChange={(e) => setLessonData({ ...lessonData, loai_bai_hoc: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
            >
              <option value="tu_vung">Từ vựng (Vocabulary)</option>
              <option value="ngu_phap">Ngữ pháp (Grammar)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Mô tả ngắn
            </label>
            <textarea
              rows="3"
              placeholder="Mô tả tóm tắt nội dung bài học..."
              value={lessonData.mo_ta}
              onChange={(e) => setLessonData({ ...lessonData, mo_ta: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition cursor-pointer"
            >
              Xác Nhận Tạo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}