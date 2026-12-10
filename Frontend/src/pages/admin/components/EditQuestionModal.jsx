import React, { useState, useEffect } from 'react';
import axiosClient from '../../../api/axiosClient';
import { X, Plus, Trash2 } from 'lucide-react';

export default function EditQuestionModal({ questionItem, lessons, onClose, onSuccess, onError }) {
  const [lessonId, setLessonId] = useState('');
  const [questionType, setQuestionType] = useState('trac_nghiem');
  const [englishSentence, setEnglishSentence] = useState('');
  const [vietnameseSentence, setVietnameseSentence] = useState('');

  const [mcqOptions, setMcqOptions] = useState(['', '', '', '']);
  const [mcqCorrectIndex, setMcqCorrectIndex] = useState(0);
  const [mcqHighlight, setMcqHighlight] = useState('');

  const [chatFragments, setChatFragments] = useState(['', '', '']);
  const [chatCorrect, setChatCorrect] = useState('');

  const [fillTarget, setFillTarget] = useState('');
  const [saving, setSaving] = useState(false);

useEffect(() => {
    if (!questionItem) return;
    const p = questionItem.payload || {};
    const rawType = questionItem.question_type || 'trac_nghiem';
    const validTypes = ['trac_nghiem', 'sap_xep_cau', 'fill_in'];
    const normalizedType = validTypes.includes(rawType) ? rawType : 'trac_nghiem';

    setLessonId(String(questionItem.lesson_id || ''));
    setQuestionType(normalizedType);
    setEnglishSentence(questionItem.english_sentence || '');
    setVietnameseSentence(questionItem.vietnamese_sentence || '');

    // Khôi phục dữ liệu MCQ
    const opts = Array.isArray(p.options) && p.options.length > 0 ? [...p.options] : ['', '', '', ''];
    while (opts.length < 2) opts.push('');
    const correctAns = p.correct_answer || p.correct || '';
    const foundIdx = opts.findIndex((o) => o === correctAns);
    setMcqOptions(opts);
    setMcqCorrectIndex(foundIdx >= 0 ? foundIdx : 0);
    setMcqHighlight(p.highlight || '');

    // Khôi phục dữ liệu Chat
    const frags = Array.isArray(p.fragments) && p.fragments.length > 0 ? [...p.fragments] : ['', '', ''];
    while (frags.length < 2) frags.push('');
    setChatFragments(frags);
    setChatCorrect(p.correct || questionItem.english_sentence || '');

    // Khôi phục dữ liệu Fill-in
    setFillTarget(p.target || p.correct || '');
  }, [questionItem]);

  const selectedLesson = lessons.find((l) => String(l.id) === String(lessonId));
  const isGrammarLesson = selectedLesson?.lesson_type === 'ngu_phap';

  const handleLessonChange = (newLessonId) => {
    setLessonId(newLessonId);
    const targetLesson = lessons.find((l) => String(l.id) === String(newLessonId));
    if (targetLesson) {
      setQuestionType(targetLesson.lesson_type === 'ngu_phap' ? 'sap_xep_cau' : 'trac_nghiem');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let payloadObj = {};

    if (questionType === 'trac_nghiem') {
      const cleaned = mcqOptions.map((s) => s.trim());
      const nonEmpty = cleaned.filter(Boolean);
      const correctVal = cleaned[mcqCorrectIndex] || '';
      if (nonEmpty.length < 2 || !correctVal) {
        onError('Câu trắc nghiệm cần ít nhất 2 lựa chọn và 1 đáp án đúng có nội dung!');
        return;
      }
      payloadObj = {
        options: nonEmpty,
        correct_answer: correctVal,
        ...(mcqHighlight.trim() ? { highlight: mcqHighlight.trim() } : {})
      };
    } else if (questionType === 'sap_xep_cau') {
      const frags = chatFragments.map((s) => s.trim()).filter(Boolean);
      const finalCorrect = chatCorrect.trim() || englishSentence.trim();
      if (frags.length < 2 || !finalCorrect) {
        onError('Câu ghép chữ (Chat) cần ít nhất 2 mảnh ghép và câu hoàn chỉnh đúng!');
        return;
      }
      payloadObj = {
        fragments: frags,
        correct: finalCorrect
      };
    } else if (questionType === 'fill_in') {
      if (!fillTarget.trim()) {
        onError('Vui lòng nhập từ cần điền (Target Word)!');
        return;
      }
      if (!englishSentence.includes('___')) {
        onError('Câu điền từ cần chứa ký hiệu ___ trong câu tiếng Anh!');
        return;
      }
      payloadObj = {
        target: fillTarget.trim()
      };
    }

    setSaving(true);
    try {
      await axiosClient.put(`/exercise/questions/${questionItem.id}`, {
        lesson_id: parseInt(lessonId, 10),
        question_type: questionType,
        english_sentence: englishSentence.trim(),
        vietnamese_sentence: vietnameseSentence.trim(),
        payload: payloadObj
      });
      onSuccess('Cập nhật câu hỏi bài tập thành công!');
    } catch (err) {
      console.error('Lỗi cập nhật câu hỏi:', err);
      onError(err.response?.data?.detail || 'Cập nhật câu hỏi thất bại!');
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
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Cập Nhật Câu Hỏi #{questionItem?.id}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Trạm bài tập liên kết *
            </label>
            <select
              required
              value={lessonId}
              onChange={(e) => handleLessonChange(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
            >
              <option value="">-- Chọn trạm bài tập --</option>
              {lessons.map((les) => (
                <option key={les.id} value={les.id}>
                  Trạm #{les.id}: {les.title} ({les.lesson_type === 'tu_vung' ? 'Quiz Từ vựng' : 'Chat Ngữ pháp'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Hình thức Minigame *
            </label>
            <select
              value={questionType}
              onChange={(e) => setQuestionType(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
            >
              {isGrammarLesson ? (
                <option value="sap_xep_cau">Ghép từ thành câu đúng (Chat Gấu Trắng)</option>
              ) : (
                <>
                  <option value="trac_nghiem">Trắc nghiệm nhiều lựa chọn (Quiz Rái cá)</option>
                  <option value="fill_in">Điền từ còn thiếu vào chỗ trống (Quiz Rái cá)</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Nội dung câu tiếng Anh *
            </label>
            <input
              type="text"
              required
              value={englishSentence}
              onChange={(e) => setEnglishSentence(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Dịch nghĩa tiếng Việt *
            </label>
            <input
              type="text"
              required
              value={vietnameseSentence}
              onChange={(e) => setVietnameseSentence(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {questionType === 'trac_nghiem' && (
            <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-2.5">
              <div className="pb-2 border-b border-emerald-100">
                <label className="block text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">
                  Từ / cụm từ cần gạch chân trong câu (tùy chọn)
                </label>
                <input
                  type="text"
                  value={mcqHighlight}
                  onChange={(e) => setMcqHighlight(e.target.value)}
                  placeholder="VD: The cat (phải khớp chữ có trong câu tiếng Anh)"
                  className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <label className="block text-xs font-bold text-emerald-800 uppercase tracking-wider pt-1">
                Các đáp án lựa chọn (Tick đáp án đúng) *
              </label>
              {mcqOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="edit-mcq-correct"
                    checked={mcqCorrectIndex === idx}
                    onChange={() => setMcqCorrectIndex(idx)}
                    className="w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...mcqOptions];
                      next[idx] = e.target.value;
                      setMcqOptions(next);
                    }}
                    placeholder={`Đáp án ${String.fromCharCode(65 + idx)}...`}
                    className="flex-1 px-3 py-2 bg-white border border-emerald-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                  <button
                    type="button"
                    disabled={mcqOptions.length <= 2}
                    onClick={() => {
                      const next = mcqOptions.filter((_, i) => i !== idx);
                      setMcqOptions(next);
                      if (mcqCorrectIndex >= next.length) setMcqCorrectIndex(0);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {mcqOptions.length < 6 && (
                <button
                  type="button"
                  onClick={() => setMcqOptions([...mcqOptions, ''])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer pt-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm đáp án
                </button>
              )}
            </div>
          )}

          {questionType === 'sap_xep_cau' && (
            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 space-y-3">
              <div>
                <label className="block text-xs font-bold text-blue-800 uppercase tracking-wider mb-1.5">
                  Các mảnh ghép câu (mỗi ô 1 mảnh) *
                </label>
                <div className="space-y-2">
                  {chatFragments.map((frag, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-bold text-blue-600 w-5">{idx + 1}.</span>
                      <input
                        type="text"
                        value={frag}
                        onChange={(e) => {
                          const next = [...chatFragments];
                          next[idx] = e.target.value;
                          setChatFragments(next);
                        }}
                        className="flex-1 px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <button
                        type="button"
                        disabled={chatFragments.length <= 2}
                        onClick={() => setChatFragments(chatFragments.filter((_, i) => i !== idx))}
                        className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setChatFragments([...chatFragments, ''])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-800 cursor-pointer mt-2"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm mảnh ghép
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-blue-800 uppercase tracking-wider mb-1">
                  Câu hoàn chỉnh đúng *
                </label>
                <input
                  type="text"
                  required
                  value={chatCorrect}
                  onChange={(e) => setChatCorrect(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-blue-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          )}

          {questionType === 'fill_in' && (
            <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-100 space-y-2">
              <label className="block text-xs font-bold text-amber-800 uppercase tracking-wider">
                Từ cần điền (Target Word) *
              </label>
              <input
                type="text"
                required
                value={fillTarget}
                onChange={(e) => setFillTarget(e.target.value)}
                className="w-full px-3.5 py-2 bg-white border border-amber-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none"
              />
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
              className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Đang lưu...' : 'Lưu Thay Đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}