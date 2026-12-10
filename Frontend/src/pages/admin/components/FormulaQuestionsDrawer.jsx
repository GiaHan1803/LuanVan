import React, { useEffect, useState } from 'react';
import axiosClient from '../../../api/axiosClient';
import {
  X, Plus, Edit2, Trash2, ArrowLeft, CheckCircle2,
  AlertCircle, HelpCircle, Save
} from 'lucide-react';

const createDefaultOptions = () => [
  { dap_an: '', co_dung_khong: true, giai_thich: '' },
  { dap_an: '', co_dung_khong: false, giai_thich: '' },
  { dap_an: '', co_dung_khong: false, giai_thich: '' },
  { dap_an: '', co_dung_khong: false, giai_thich: '' },
];

export default function FormulaQuestionsDrawer({ formula, onClose, onCountChange }) {
  const [mode, setMode] = useState('list'); // 'list' | 'form'
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // State cho Form Thêm / Sửa
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState(createDefaultOptions());
  const [originalOptionIds, setOriginalOptionIds] = useState([]);

  useEffect(() => {
    if (formula?.id) {
      fetchQuestionsAndOptions();
    }
  }, [formula?.id]);

  const fetchQuestionsAndOptions = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const qRes = await axiosClient.get(`/learning/cauhoi/congthuc/${formula.id}`);
      const qList = qRes.data || [];

      const enriched = await Promise.all(
        qList.map(async (q) => {
          try {
            const optRes = await axiosClient.get(`/learning/luachon/cauhoi/${q.id}`);
            return { ...q, options: optRes.data || [] };
          } catch {
            return { ...q, options: [] };
          }
        })
      );

      setQuestions(enriched);
      if (onCountChange) onCountChange(formula.id, enriched.length);
    } catch (err) {
      console.error('Lỗi tải danh sách câu hỏi:', err);
      setErrorMsg('Không thể tải danh sách câu hỏi của công thức này.');
    } finally {
      setLoading(false);
    }
  };

  // Mở form Thêm mới
  const handleOpenAddForm = () => {
    setEditingQuestion(null);
    setQuestionText('');
    setOptions(createDefaultOptions());
    setOriginalOptionIds([]);
    setErrorMsg('');
    setMode('form');
  };

  // Mở form Sửa
  const handleOpenEditForm = (q) => {
    setEditingQuestion(q);
    setQuestionText(q.cau || '');
    const existingOpts = (q.options || []).map((o) => ({
      id: o.id,
      dap_an: o.dap_an || '',
      co_dung_khong: Boolean(o.co_dung_khong),
      giai_thich: o.giai_thich || '',
    }));

    // Đảm bảo hiển thị tối thiểu 2 dòng trong form
    while (existingOpts.length < 2) {
      existingOpts.push({ dap_an: '', co_dung_khong: false, giai_thich: '' });
    }

    setOptions(existingOpts);
    setOriginalOptionIds((q.options || []).map((o) => o.id));
    setErrorMsg('');
    setMode('form');
  };

  // Xóa câu hỏi (DB tự cascade xóa các lựa chọn)
  const handleDeleteQuestion = async (q) => {
    if (!window.confirm(`Bạn có chắc muốn xóa câu hỏi này?\n"${q.cau}"`)) return;
    try {
      await axiosClient.delete(`/learning/cauhoi/${q.id}`);
      await fetchQuestionsAndOptions();
    } catch (err) {
      console.error('Lỗi xóa câu hỏi:', err);
      setErrorMsg('Xóa câu hỏi thất bại!');
    }
  };

  // Thao tác trên danh sách đáp án trong Form
  const handleOptionChange = (index, field, value) => {
    setOptions((prev) =>
      prev.map((opt, i) => (i === index ? { ...opt, [field]: value } : opt))
    );
  };

  const handleSelectCorrect = (index) => {
    setOptions((prev) =>
      prev.map((opt, i) => ({ ...opt, co_dung_khong: i === index }))
    );
  };

  const handleAddOptionRow = () => {
    if (options.length >= 6) return;
    setOptions((prev) => [...prev, { dap_an: '', co_dung_khong: false, giai_thich: '' }]);
  };

  const handleRemoveOptionRow = (index) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== index));
  };

  // Kiểm tra dữ liệu hợp lệ trước khi lưu
  const validOptions = options.filter((o) => o.dap_an.trim() !== '');
  const hasCorrectOption = validOptions.some((o) => o.co_dung_khong);
  const canSubmit = questionText.trim() !== '' && validOptions.length >= 2 && hasCorrectOption;

  const handleSaveForm = async (e) => {
    e.preventDefault();
    if (!canSubmit) {
      setErrorMsg('Vui lòng nhập đề bài, tối thiểu 2 đáp án và tick chọn 1 đáp án đúng (có nội dung).');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    try {
      if (!editingQuestion) {
        // --- CHẾ ĐỘ THÊM MỚI ---
        const qRes = await axiosClient.post('/learning/cauhoi', {
          id_congthuc: formula.id,
          cau: questionText.trim(),
        });
        const newQuestionId = qRes.data.id;

        await Promise.all(
          validOptions.map((opt) =>
            axiosClient.post('/learning/luachon', {
              id_cauhoi: newQuestionId,
              dap_an: opt.dap_an.trim(),
              co_dung_khong: Boolean(opt.co_dung_khong),
              giai_thich: opt.giai_thich.trim() || null,
            })
          )
        );
      } else {
        // --- CHẾ ĐỘ CẬP NHẬT (Cần API PUT bên learning_router.py) ---
        await axiosClient.put(`/learning/cauhoi/${editingQuestion.id}`, {
          id_congthuc: formula.id,
          cau: questionText.trim(),
        });

        const currentIds = validOptions.filter((o) => o.id).map((o) => o.id);
        const deletedIds = originalOptionIds.filter((id) => !currentIds.includes(id));

        await Promise.all([
          ...deletedIds.map((id) => axiosClient.delete(`/learning/luachon/${id}`)),
          ...validOptions.map((opt) => {
            const payload = {
              id_cauhoi: editingQuestion.id,
              dap_an: opt.dap_an.trim(),
              co_dung_khong: Boolean(opt.co_dung_khong),
              giai_thich: opt.giai_thich.trim() || null,
            };
            return opt.id
              ? axiosClient.put(`/learning/luachon/${opt.id}`, payload)
              : axiosClient.post('/learning/luachon', payload);
          }),
        ]);
      }

      await fetchQuestionsAndOptions();
      setMode('list');
    } catch (err) {
      console.error('Lỗi lưu câu hỏi:', err);
      if (err.response?.status === 405) {
        setErrorMsg('Backend chưa có route PUT /cauhoi/{id} và PUT /luachon/{id} trong learning_router.py để lưu chỉnh sửa.');
      } else {
        setErrorMsg(err.response?.data?.detail || 'Lưu câu hỏi thất bại, vui lòng thử lại!');
      }
    } finally {
      setSaving(false);
    }
  };

  if (!formula) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER GHIM CỐ ĐỊNH: Giữ ngữ cảnh Công thức */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              <HelpCircle className="w-4 h-4" />
              Câu hỏi củng cố công thức
            </div>
            <h3 className="text-lg font-bold text-slate-800 truncate">{formula.tieu_de}</h3>
            <div className="mt-2 inline-block px-3 py-1 bg-slate-800 text-blue-300 font-mono text-xs font-semibold rounded-lg max-w-full overflow-x-auto">
              {formula.noi_dung}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/70 rounded-lg transition cursor-pointer shrink-0"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* THANH ĐIỀU HƯỚNG PHỤ TRONG DRAWER */}
        <div className="px-6 py-3 border-b border-slate-100 bg-white flex items-center justify-between shrink-0">
          {mode === 'list' ? (
            <>
              <span className="text-sm font-semibold text-slate-600">
                Danh sách câu hỏi ({questions.length})
              </span>
              <button
                onClick={handleOpenAddForm}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Thêm câu hỏi mới
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => { setMode('list'); setErrorMsg(''); }}
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
              </button>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {editingQuestion ? `Sửa câu hỏi #${editingQuestion.id}` : 'Tạo câu hỏi mới'}
              </span>
            </>
          )}
        </div>

        {/* THÔNG BÁO LỖI */}
        {errorMsg && (
          <div className="mx-6 mt-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl flex items-start gap-2.5 shrink-0">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ================= CHẾ ĐỘ A: DANH SÁCH CARD CÂU HỎI ================= */}
        {mode === 'list' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
            {loading ? (
              <div className="py-16 text-center text-slate-400 font-medium animate-pulse">
                Đang tải câu hỏi và đáp án...
              </div>
            ) : questions.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-slate-300 px-6">
                <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600 font-semibold">Công thức này chưa có câu hỏi nào</p>
                <p className="text-slate-400 text-sm mt-1">
                  Bấm "Thêm câu hỏi mới" để tạo trắc nghiệm củng cố cho người học.
                </p>
              </div>
            ) : (
              questions.map((q, qIdx) => {
                const opts = q.options || [];
                const missingCorrect = !opts.some((o) => o.co_dung_khong);
                const tooFewOptions = opts.length < 2;

                return (
                  <div
                    key={q.id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
                  >
                    {/* Header Card */}
                    <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-md">
                          Câu {qIdx + 1}
                        </span>
                        {(tooFewOptions || missingCorrect) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-800 text-xs font-semibold rounded-md">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {tooFewOptions ? 'Thiếu phương án (< 2)' : 'Chưa chọn đáp án đúng'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditForm(q)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                          title="Sửa câu hỏi"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Xóa câu hỏi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Nội dung đề & 4 đáp án */}
                    <div className="p-5">
                      <p className="font-bold text-slate-800 text-[0.95rem] mb-3 leading-relaxed">
                        {q.cau}
                      </p>

                      <div className="space-y-2">
                        {opts.length === 0 ? (
                          <p className="text-xs italic text-slate-400">Chưa có lựa chọn đáp án.</p>
                        ) : (
                          opts.map((opt, optIdx) => {
                            const isCorrect = Boolean(opt.co_dung_khong);
                            return (
                              <div
                                key={opt.id || optIdx}
                                className={`px-3.5 py-2.5 rounded-xl border text-sm ${
                                  isCorrect
                                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                                    : 'bg-slate-50/50 border-slate-100 text-slate-700'
                                }`}
                              >
                                <div className="flex items-start gap-2.5">
                                  <span
                                    className={`w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                                      isCorrect
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-slate-200 text-slate-600'
                                    }`}
                                  >
                                    {String.fromCharCode(65 + optIdx)}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 font-semibold">
                                      <span>{opt.dap_an}</span>
                                      {isCorrect && (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                      )}
                                    </div>
                                    {opt.giai_thich && (
                                      <p className="text-xs text-slate-500 mt-1 leading-snug">
                                        Giải thích: {opt.giai_thich}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ================= CHẾ ĐỘ B: FORM THÊM / SỬA GỘP ================= */}
        {mode === 'form' && (
          <>
            <form
              id="formula-question-form"
              onSubmit={handleSaveForm}
              className="flex-1 overflow-y-auto p-6 space-y-6 bg-white"
            >
              {/* Đề bài */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Nội dung câu hỏi <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows="3"
                  required
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder='VD: Chọn dạng đúng của động từ: "She usually _______ (go) to school."'
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-400 outline-none resize-none"
                />
              </div>

              {/* Các lựa chọn đáp án */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-slate-700">
                    Các lựa chọn đáp án <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-xs text-slate-500">
                    Tick tròn vào duy nhất 1 đáp án đúng
                  </span>
                </div>

                <div className="space-y-3">
                  {options.map((opt, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border transition-all ${
                        opt.co_dung_khong
                          ? 'bg-emerald-50/50 border-emerald-300'
                          : 'bg-slate-50/60 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="correct-option-radio"
                          checked={opt.co_dung_khong}
                          onChange={() => handleSelectCorrect(idx)}
                          className="w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
                          title="Đánh dấu là đáp án đúng"
                        />
                        <span className="w-6 h-6 rounded-md bg-white border border-slate-200 text-xs font-bold text-slate-600 flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <input
                          type="text"
                          value={opt.dap_an}
                          onChange={(e) => handleOptionChange(idx, 'dap_an', e.target.value)}
                          placeholder={`Nhập đáp án ${String.fromCharCode(65 + idx)}...`}
                          className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveOptionRow(idx)}
                          disabled={options.length <= 2}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          title="Xóa đáp án này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-2 pl-9">
                        <input
                          type="text"
                          value={opt.giai_thich}
                          onChange={(e) => handleOptionChange(idx, 'giai_thich', e.target.value)}
                          placeholder="Giải thích lý do đúng / sai (không bắt buộc)..."
                          className="w-full px-3 py-1.5 bg-white/80 border border-slate-200/80 rounded-lg text-xs text-slate-600 focus:bg-white focus:ring-2 focus:ring-indigo-300 outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {options.length < 6 && (
                  <button
                    type="button"
                    onClick={handleAddOptionRow}
                    className="mt-3 flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Thêm lựa chọn đáp án
                  </button>
                )}
              </div>
            </form>

            {/* FOOTER GHIM DƯỚI */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
              <span className="text-xs text-slate-500">
                {!canSubmit ? 'Cần đề bài, ≥ 2 đáp án và 1 đáp án đúng' : 'Sẵn sàng lưu'}
              </span>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => { setMode('list'); setErrorMsg(''); }}
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  form="formula-question-form"
                  disabled={!canSubmit || saving}
                  className="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Đang lưu...' : (editingQuestion ? 'Cập nhật câu hỏi' : 'Lưu câu hỏi')}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}