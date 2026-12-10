import React, { useState, useEffect } from 'react';
import axiosClient from '../../../api/axiosClient';
import { X, AlertTriangle } from 'lucide-react';

export default function AddExerciseLessonModal({
  chapters,
  lessons = [],
  lessonItem = null,
  defaultChapterId = '',
  onClose,
  onSuccess,
  onError
}) {
  const isEditMode = Boolean(lessonItem);

  const getNextOrderIndex = (chapId, excludeLessonId = null) => {
    if (!chapId) return 1;
    const siblings = lessons.filter(
      (l) =>
        String(l.chapter_id) === String(chapId) &&
        String(l.id) !== String(excludeLessonId)
    );
    if (siblings.length === 0) return 1;
    const maxOrder = Math.max(...siblings.map((l) => Number(l.order_index) || 0));
    return maxOrder + 1;
  };

  const [lessonData, setLessonData] = useState({
    chapter_id: '',
    title: '',
    lesson_type: 'tu_vung',
    order_index: 1
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (lessonItem) {
      setLessonData({
        chapter_id: String(lessonItem.chapter_id || ''),
        title: lessonItem.title || '',
        lesson_type: lessonItem.lesson_type || 'tu_vung',
        order_index: lessonItem.order_index ?? 1
      });
    } else {
      const initChapterId = defaultChapterId
        ? String(defaultChapterId)
        : chapters.length > 0
          ? String(chapters[0].id)
          : '';
      setLessonData({
        chapter_id: initChapterId,
        title: '',
        lesson_type: 'tu_vung',
        order_index: getNextOrderIndex(initChapterId)
      });
    }
  }, [lessonItem, chapters, lessons, defaultChapterId]);

  // Khi đổi Chương trên dropdown, tự tính lại số thứ tự tiếp theo của Chương mới
  const handleChapterChange = (newChapId) => {
    let nextOrder = getNextOrderIndex(newChapId, lessonItem?.id);

    // Nếu đang sửa và chọn quay lại đúng Chương gốc ban đầu thì giữ lại số cũ
    if (isEditMode && String(newChapId) === String(lessonItem.chapter_id)) {
      nextOrder = lessonItem.order_index ?? 1;
    }

    setLessonData((prev) => ({
      ...prev,
      chapter_id: newChapId,
      order_index: nextOrder
    }));
  };

  // Kiểm tra trùng thứ tự trong cùng Chương (chỉ cảnh báo nhẹ, không chặn lưu)
  const parsedOrder = parseInt(lessonData.order_index, 10);
  const isDuplicateOrder =
    lessonData.chapter_id !== '' &&
    !Number.isNaN(parsedOrder) &&
    lessons.some(
      (l) =>
        String(l.chapter_id) === String(lessonData.chapter_id) &&
        String(l.id) !== String(lessonItem?.id) &&
        Number(l.order_index) === parsedOrder
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!lessonData.chapter_id || !lessonData.title.trim()) {
      onError('Vui lòng chọn Chương và nhập tên Trạm bài tập!');
      return;
    }

    const payload = {
      chapter_id: parseInt(lessonData.chapter_id, 10),
      title: lessonData.title.trim(),
      lesson_type: lessonData.lesson_type,
      order_index: Number.isNaN(parsedOrder) ? 1 : parsedOrder,
      logo: lessonItem?.logo || null
    };

    setSaving(true);
    try {
      if (isEditMode) {
        await axiosClient.put(`/exercise/lessons/${lessonItem.id}`, payload);
        onSuccess(`Đã cập nhật trạm bài tập "${payload.title}" thành công!`);
      } else {
        await axiosClient.post('/exercise/lessons', payload);
        onSuccess(`Đã tạo trạm bài tập "${payload.title}" thành công!`);
      }
    } catch (err) {
      console.error('Lỗi lưu trạm bài tập:', err);
      onError(err.response?.data?.detail || 'Lưu trạm bài tập thất bại!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">
            {isEditMode ? 'Sửa Trạm Bài Tập Lộ Trình' : 'Tạo Trạm Bài Tập Lộ Trình'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Chương lộ trình (Chapter) *
            </label>
            <select
              required
              value={lessonData.chapter_id}
              onChange={(e) => handleChapterChange(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
            >
              <option value="">-- Chọn chương --</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Tên trạm bài tập *
            </label>
            <input
              type="text"
              required
              placeholder="VD: Bài 1: Động vật (Animals)"
              value={lessonData.title}
              onChange={(e) => setLessonData({ ...lessonData, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Loại minigame *
              </label>
              <select
                value={lessonData.lesson_type}
                onChange={(e) => setLessonData({ ...lessonData, lesson_type: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
              >
                <option value="tu_vung">Từ vựng (Quiz Rái cá)</option>
                <option value="ngu_phap">Ngữ pháp (Chat Gấu Trắng)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Thứ tự *
              </label>
              <input
                type="number"
                min="1"
                required
                value={lessonData.order_index}
                onChange={(e) => setLessonData({ ...lessonData, order_index: e.target.value })}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:bg-white focus:ring-2 outline-none ${
                  isDuplicateOrder
                    ? 'bg-amber-50 border-amber-300 focus:ring-amber-400'
                    : 'bg-slate-50 border-slate-200 focus:ring-indigo-500'
                }`}
              />
            </div>
          </div>

          {isDuplicateOrder && (
            <div className="flex items-start gap-2 px-3 py-2 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                Chương này đã có trạm ở vị trí #{parsedOrder}. Bạn vẫn có thể lưu, hoặc đổi số khác để thứ tự hiển thị rõ ràng hơn.
              </span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Đang lưu...' : (isEditMode ? 'Lưu Thay Đổi' : 'Xác Nhận Tạo')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}