import React, { useState, useEffect } from 'react';
import axiosClient from '../../../api/axiosClient';
import { X, FileText, Type, AlignLeft, BookOpen, Layers } from 'lucide-react';

export default function AddFormulaModal({
  lessons,
  formulaItem = null,
  defaultLessonId = '',
  onClose,
  onSuccess,
  onError
}) {
  const isEditMode = Boolean(formulaItem);

  const [formData, setFormData] = useState({
    id_baihoc: '',
    tieu_de: '',
    noi_dung: '',
    phan_tich: '',
    loai_cong_thuc: 'Ngữ pháp'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (formulaItem) {
      setFormData({
        id_baihoc: String(formulaItem.id_baihoc || ''),
        tieu_de: formulaItem.tieu_de || '',
        noi_dung: formulaItem.noi_dung || '',
        phan_tich: formulaItem.phan_tich || '',
        loai_cong_thuc: formulaItem.loai_cong_thuc || 'Ngữ pháp'
      });
    } else {
      setFormData({
        id_baihoc: defaultLessonId ? String(defaultLessonId) : '',
        tieu_de: '',
        noi_dung: '',
        phan_tich: '',
        loai_cong_thuc: 'Ngữ pháp'
      });
    }
  }, [formulaItem, defaultLessonId]);

  const grammarLessons = lessons.filter(l => l.loai_bai_hoc !== 'tu_vung');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.id_baihoc || !formData.tieu_de.trim() || !formData.noi_dung.trim()) {
      onError('Vui lòng nhập đầy đủ Bài học, Tiêu đề và Nội dung công thức!');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        id_baihoc: parseInt(formData.id_baihoc, 10),
        tieu_de: formData.tieu_de.trim(),
        noi_dung: formData.noi_dung.trim(),
        phan_tich: formData.phan_tich ? formData.phan_tich.trim() : null,
        loai_cong_thuc: formData.loai_cong_thuc.trim() || 'Ngữ pháp'
      };

      if (isEditMode) {
        await axiosClient.put(`/learning/congthuc/${formulaItem.id}`, payload);
        onSuccess('Cập nhật công thức thành công!');
      } else {
        await axiosClient.post('/learning/congthuc', payload);
        onSuccess('Thêm công thức mới thành công!');
      }
    } catch (err) {
      console.error('Lỗi lưu công thức:', err);
      onError(err.response?.data?.detail || err.response?.data?.error || 'Lưu công thức thất bại!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-fade-in p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              {isEditMode ? 'Chỉnh Sửa Công Thức' : 'Thêm Công Thức Mới'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form id="formula-modal-form" onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
                <BookOpen className="w-4 h-4 text-slate-400" /> Thuộc bài học <span className="text-rose-500">*</span>
              </label>
              <select
                name="id_baihoc"
                value={formData.id_baihoc}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-400 outline-none transition-all cursor-pointer"
                required
              >
                <option value="">-- Chọn bài học chứa công thức này --</option>
                {grammarLessons.map(les => (
                  <option key={les.id} value={les.id}>
                    Bài #{les.id}: {les.tieu_de}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
                  <Type className="w-4 h-4 text-slate-400" /> Tiêu đề công thức <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="tieu_de"
                  value={formData.tieu_de}
                  onChange={handleChange}
                  placeholder="VD: Khẳng định Hiện Tại Đơn"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-400 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
                  <Layers className="w-4 h-4 text-slate-400" /> Phân loại
                </label>
                <input
                  type="text"
                  name="loai_cong_thuc"
                  value={formData.loai_cong_thuc}
                  onChange={handleChange}
                  placeholder="VD: Ngữ pháp, Email..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-400 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
                <FileText className="w-4 h-4 text-slate-400" /> Nội dung / Cấu trúc <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="noi_dung"
                value={formData.noi_dung}
                onChange={handleChange}
                placeholder="VD: S + V(s/es) + O"
                className="w-full px-4 py-3 bg-slate-800 text-blue-300 font-mono font-bold tracking-wider border border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-400 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
                <AlignLeft className="w-4 h-4 text-slate-400" /> Phân tích & Giải thích
              </label>
              <textarea
                name="phan_tich"
                value={formData.phan_tich}
                onChange={handleChange}
                placeholder="Giải thích chi tiết cách dùng, dấu hiệu nhận biết hoặc lưu ý..."
                rows="3"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-400 outline-none transition-all resize-none"
              ></textarea>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition cursor-pointer"
            disabled={isSubmitting}
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form="formula-modal-form"
            disabled={isSubmitting || !formData.id_baihoc || !formData.tieu_de.trim() || !formData.noi_dung.trim()}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? 'Đang lưu...' : (isEditMode ? 'Lưu Thay Đổi' : 'Lưu Công Thức')}
          </button>
        </div>
      </div>
    </div>
  );
}