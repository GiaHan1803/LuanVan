import React, { useState } from 'react';
import axiosClient from '../../../api/axiosClient';

export default function AddVocabModal({ lessons, onClose, onSuccess, onError }) {
  const [vocabData, setVocabData] = useState({
    id_baihoc: lessons.length > 0 ? lessons[0].id : '',
    tiengAnh: '',
    tiengViet: '',
    phienAm: '',
    viDu_tiengAnh: '',
    dichNghia_tiengViet: '',
    hinhAnh_path: '',
    amThanh_path: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vocabData.id_baihoc) {
      alert('Vui lòng chọn bài học liên kết!');
      return;
    }

    const payload = {
      id_baihoc: parseInt(vocabData.id_baihoc),
      tiengAnh: vocabData.tiengAnh.trim(),
      tiengViet: vocabData.tiengViet.trim(),
      phienAm: vocabData.phienAm ? vocabData.phienAm.trim() : null,
      viDu_tiengAnh: vocabData.viDu_tiengAnh ? vocabData.viDu_tiengAnh.trim() : null,
      dichNghia_tiengViet: vocabData.dichNghia_tiengViet ? vocabData.dichNghia_tiengViet.trim() : null,
      hinhAnh_path: vocabData.hinhAnh_path ? vocabData.hinhAnh_path.trim() : null,
      amThanh_path: vocabData.amThanh_path ? vocabData.amThanh_path.trim() : null
    };

    try {
      await axiosClient.post('/learning/tuvung', payload);
      onSuccess(`Đã thêm mới từ vựng "${payload.tiengAnh}" thành công!`);
    } catch (err) {
      console.error("Lỗi thêm từ vựng:", err);
      onError(err.response?.data?.detail || 'Thêm từ vựng thất bại!');
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Thêm Từ Vựng Mới</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Bài học liên kết *
            </label>
            <select
              required
              value={vocabData.id_baihoc}
              onChange={(e) => setVocabData({ ...vocabData, id_baihoc: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-pink-500 outline-none cursor-pointer"
            >
              <option value="">-- Chọn bài học --</option>
              {lessons.map(les => (
                <option key={les.id} value={les.id}>
                  Bài #{les.id}: {les.tieu_de}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Từ tiếng Anh *
              </label>
              <input
                type="text"
                required
                placeholder="ví dụ: Apple"
                value={vocabData.tiengAnh}
                onChange={(e) => setVocabData({ ...vocabData, tiengAnh: e.target.value })}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-pink-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Phiên âm (IPA)
              </label>
              <input
                type="text"
                placeholder="ví dụ: /ˈæp.əl/"
                value={vocabData.phienAm}
                onChange={(e) => setVocabData({ ...vocabData, phienAm: e.target.value })}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-pink-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Nghĩa tiếng Việt *
            </label>
            <input
              type="text"
              required
              placeholder="ví dụ: Quả táo"
              value={vocabData.tiengViet}
              onChange={(e) => setVocabData({ ...vocabData, tiengViet: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-pink-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Câu ví dụ tiếng Anh
            </label>
            <input
              type="text"
              placeholder="ví dụ: I eat an apple every day."
              value={vocabData.viDu_tiengAnh}
              onChange={(e) => setVocabData({ ...vocabData, viDu_tiengAnh: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-pink-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Dịch nghĩa câu ví dụ
            </label>
            <input
              type="text"
              placeholder="ví dụ: Tôi ăn một quả táo mỗi ngày."
              value={vocabData.dichNghia_tiengViet}
              onChange={(e) => setVocabData({ ...vocabData, dichNghia_tiengViet: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-pink-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Đường dẫn hình ảnh (URL)
            </label>
            <input
              type="text"
              placeholder="https://images.unsplash.com/..."
              value={vocabData.hinhAnh_path}
              onChange={(e) => setVocabData({ ...vocabData, hinhAnh_path: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-pink-500 outline-none"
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
              className="px-6 py-2.5 text-sm font-semibold text-white bg-pink-600 rounded-xl hover:bg-pink-700 shadow-sm shadow-pink-200 transition cursor-pointer"
            >
              Xác Nhận Thêm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}