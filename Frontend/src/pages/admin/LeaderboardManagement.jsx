import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import axiosClient from '../../api/axiosClient';

export default function LeaderboardManagement() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [sortBy, setSortBy] = useState('overall'); // 'overall' | 'roadmap' | 'theory'
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const [usersLeaderboard, setUsersLeaderboard] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUserLogs, setSelectedUserLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const detailSectionRef = useRef(null);

  const formatShortDate = (isoStr) => {
    if (!isoStr) return '--/--';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '--/--';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}`;
  };

  const mapLogActionText = (action) => {
    switch (action) {
      case 'LOGIN_SUCCESS':
        return 'Đăng nhập hệ thống';
      case 'LOGOUT':
        return 'Đăng xuất hệ thống';
      case 'UPDATED_PROFILE':
        return 'Cập nhật thông tin cá nhân';
      case 'CHANGED_PASSWORD':
        return 'Đổi mật khẩu tài khoản';
      case 'BANNED_BY_ADMIN':
        return 'Tài khoản bị khóa bởi quản trị viên';
      case 'UNBANNED_BY_ADMIN':
        return 'Tài khoản được mở khóa bởi quản trị viên';
      default:
        return action;
    }
  };

  const fetchLeaderboardData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [userRes, exerciseRes, learningRes] = await Promise.all([
        axiosClient.get('/auth/admin/stats'),
        axiosClient.get('/exercise/admin/stats'),
        axiosClient.get('/learning/admin/stats'),
      ]);

      const users = userRes.data?.data?.users || [];
      const chapters = exerciseRes.data?.chapters || [];
      const stations = exerciseRes.data?.stations || [];
      const exerciseProgress = exerciseRes.data?.progress || [];

      const lessons = learningRes.data?.lessons || [];
      const totalLearningQuestions = learningRes.data?.total_questions || 0;
      const lessonProgress = learningRes.data?.lesson_progress || [];
      const questionProgress = learningRes.data?.question_progress || [];

      const stationMap = new Map(stations.map((s) => [s.id, s]));
      const lessonMap = new Map(lessons.map((l) => [l.id, l]));

      const vocabLessons = lessons.filter((l) => l.loai_bai_hoc === 'tu_vung');
      const grammarLessons = lessons.filter((l) => l.loai_bai_hoc === 'ngu_phap');

      const enrichedUsers = users.map((u) => {
        // 1. Roadmap (Exercise)
        const userExProgress = exerciseProgress.filter((p) => p.user_id === u.id);
        const completedStationIds = new Set(userExProgress.map((p) => p.lesson_id));

        const chapterStats = chapters.map((chap) => {
          const chapStations = stations.filter((s) => s.chapter_id === chap.id);
          const doneInChap = chapStations.filter((s) => completedStationIds.has(s.id)).length;
          const percent =
            chapStations.length > 0 ? Math.round((doneInChap / chapStations.length) * 100) : 0;
          return { name: chap.name, percent };
        });

        // 2. Lý thuyết (Learning)
        const userLessonProgress = lessonProgress.filter((p) => p.id_user === u.id);
        const completedLessonIds = new Set(userLessonProgress.map((p) => p.id_bai_hoc));

        const vocabDone = vocabLessons.filter((l) => completedLessonIds.has(l.id)).length;
        const grammarDone = grammarLessons.filter((l) => completedLessonIds.has(l.id)).length;

        const vocabPercent =
          vocabLessons.length > 0 ? Math.round((vocabDone / vocabLessons.length) * 100) : 0;
        const grammarPercent =
          grammarLessons.length > 0 ? Math.round((grammarDone / grammarLessons.length) * 100) : 0;

        const correctAnswers = questionProgress.filter((q) => q.id_user === u.id).length;

        // 3. Sự kiện học tập (gộp với log đăng nhập khi chọn user)
        const learningEvents = [
          ...userExProgress.map((p) => {
            const st = stationMap.get(p.lesson_id);
            return {
              timestamp: p.completed_at ? new Date(p.completed_at).getTime() : 0,
              date: formatShortDate(p.completed_at),
              type: 'station',
              text: `Hoàn thành Trạm: ${st ? st.title : `#${p.lesson_id}`}`,
            };
          }),
          ...userLessonProgress.map((p) => {
            const ls = lessonMap.get(p.id_bai_hoc);
            const tag = ls?.loai_bai_hoc === 'tu_vung' ? 'Từ vựng' : 'Ngữ pháp';
            return {
              timestamp: p.ngay_hoan_thanh ? new Date(p.ngay_hoan_thanh).getTime() : 0,
              date: formatShortDate(p.ngay_hoan_thanh),
              type: 'lesson',
              text: `Hoàn thành Bài: ${ls ? `${ls.tieu_de} (${tag})` : `#${p.id_bai_hoc}`}`,
            };
          }),
        ];

        return {
          id: u.id,
          name: u.name,
          email: u.email,
          roadmapDone: completedStationIds.size,
          roadmapTotal: stations.length,
          theoryDone: completedLessonIds.size,
          theoryTotal: lessons.length,
          chapters: chapterStats,
          theoryDetail: {
            vocabPercent,
            grammarPercent,
            correctAnswers,
            totalQuestions: totalLearningQuestions,
          },
          learningEvents,
        };
      });

      setUsersLeaderboard(enrichedUsers);
      if (enrichedUsers.length > 0) {
        setSelectedUserId((prev) => prev ?? enrichedUsers[0].id);
      }
    } catch (err) {
      console.error('Lỗi tải Bảng xếp hạng:', err);
      setErrorMsg(err.response?.data?.detail || err.message || 'Không thể tải dữ liệu bảng xếp hạng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboardData();
  }, [fetchLeaderboardData]);

  // Sắp xếp và gắn thứ hạng
  const rankedUsers = useMemo(() => {
    const enriched = usersLeaderboard.map((u) => {
      const roadmapPercent =
        u.roadmapTotal > 0 ? Math.round((u.roadmapDone / u.roadmapTotal) * 100) : 0;
      const theoryPercent =
        u.theoryTotal > 0 ? Math.round((u.theoryDone / u.theoryTotal) * 100) : 0;
      const avgPercent = Math.round((roadmapPercent + theoryPercent) / 2);
      return {
        ...u,
        roadmapPercent,
        theoryPercent,
        avgPercent,
      };
    });

    enriched.sort((a, b) => {
      if (sortBy === 'roadmap') return b.roadmapPercent - a.roadmapPercent;
      if (sortBy === 'theory') return b.theoryPercent - a.theoryPercent;
      return b.avgPercent - a.avgPercent;
    });

    return enriched.map((u, idx) => ({ ...u, rank: idx + 1 }));
  }, [usersLeaderboard, sortBy]);

  const selectedUser = useMemo(() => {
    if (rankedUsers.length === 0) return null;
    return rankedUsers.find((u) => u.id === selectedUserId) || rankedUsers[0];
  }, [rankedUsers, selectedUserId]);

  // Lấy nhật ký đăng nhập/tài khoản của user đang chọn
  useEffect(() => {
    if (!selectedUser?.id) {
      setSelectedUserLogs([]);
      return;
    }

    let cancelled = false;
    const fetchLogs = async () => {
      setLoadingLogs(true);
      try {
        const res = await axiosClient.get(`/auth/admin/users/${selectedUser.id}/logs`);
        if (!cancelled) {
          const logs = res.data?.data || [];
          const logEvents = logs.map((log) => ({
            timestamp: log.created_at ? new Date(log.created_at).getTime() : 0,
            date: formatShortDate(log.created_at),
            type: 'login',
            text: mapLogActionText(log.action),
          }));
          setSelectedUserLogs(logEvents);
        }
      } catch (err) {
        console.error('Lỗi tải nhật ký user:', err);
        if (!cancelled) setSelectedUserLogs([]);
      } finally {
        if (!cancelled) setLoadingLogs(false);
      }
    };

    fetchLogs();
    return () => {
      cancelled = true;
    };
  }, [selectedUser?.id]);

  // Gộp Timeline từ 3 nguồn (Exercise + Learning + User Logs)
  const combinedActivities = useMemo(() => {
    if (!selectedUser) return [];
    return [...(selectedUser.learningEvents || []), ...selectedUserLogs]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 12);
  }, [selectedUser, selectedUserLogs]);

  const totalPages = Math.max(1, Math.ceil(rankedUsers.length / pageSize));
  const paginatedUsers = rankedUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleSortChange = (mode) => {
    setSortBy(mode);
    setCurrentPage(1);
  };

  const handleInspectUser = (userId) => {
    setSelectedUserId(userId);
    if (detailSectionRef.current) {
      detailSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderRankCell = (rank) => {
    if (rank === 1) return <span className="text-lg">🥇</span>;
    if (rank === 2) return <span className="text-lg">🥈</span>;
    if (rank === 3) return <span className="text-lg">🥉</span>;
    return <span className="font-bold text-slate-600">{rank}</span>;
  };

  const renderActivityIcon = (type) => {
    if (type === 'station') return '🗺️';
    if (type === 'lesson') return '📚';
    return '🔑';
  };

  const accuracyPercent =
    selectedUser && selectedUser.theoryDetail.totalQuestions > 0
      ? Math.round(
          (selectedUser.theoryDetail.correctAnswers / selectedUser.theoryDetail.totalQuestions) * 100
        )
      : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-indigo-600 font-medium">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mr-3"></div>
        Đang tải bảng xếp hạng...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="max-w-xl mx-auto mt-12 bg-white p-6 rounded-2xl border border-rose-200 text-center space-y-4">
        <p className="text-rose-600 font-semibold">{errorMsg}</p>
        <button
          type="button"
          onClick={fetchLeaderboardData}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 cursor-pointer"
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
          Bảng Xếp Hạng & Tiến Độ Cá Nhân
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Theo dõi thứ hạng học viên và kiểm tra chi tiết tiến độ Roadmap, Lý thuyết cùng nhật ký học tập.
        </p>
      </div>

      {/* KHỐI 1: BẢNG XẾP HẠNG USER */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span>🏆</span>
            <span>Bảng Xếp Hạng User</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Sắp xếp:</span>
            {[
              { key: 'overall', label: 'Tổng hợp' },
              { key: 'roadmap', label: 'Roadmap' },
              { key: 'theory', label: 'Lý thuyết' },
            ].map((tab) => {
              const isActive = sortBy === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleSortChange(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab.label} {isActive ? '✓' : ''}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-xs font-bold uppercase text-slate-500">
                <th className="py-3 px-4 w-16 text-center">Hạng</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Roadmap</th>
                <th className="py-3 px-4">Lý thuyết</th>
                <th className="py-3 px-4 text-center">TB %</th>
                <th className="py-3 px-4 text-center w-20">Xem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => {
                  const isSelected = selectedUser?.id === user.id;
                  return (
                    <tr
                      key={user.id}
                      onClick={() => setSelectedUserId(user.id)}
                      className={`transition-colors cursor-pointer ${
                        isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3 px-4 text-center">{renderRankCell(user.rank)}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">{user.name}</div>
                        <div className="text-xs text-slate-400">{user.email}</div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700">
                        <span>
                          {user.roadmapDone}/{user.roadmapTotal}
                        </span>
                        <span className="text-xs text-slate-400 ml-1.5">
                          ({user.roadmapPercent}%)
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700">
                        <span>
                          {user.theoryDone}/{user.theoryTotal}
                        </span>
                        <span className="text-xs text-slate-400 ml-1.5">
                          ({user.theoryPercent}%)
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-extrabold ${
                            user.avgPercent >= 80
                              ? 'bg-emerald-50 text-emerald-700'
                              : user.avgPercent >= 60
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {user.avgPercent}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleInspectUser(user.id);
                          }}
                          title={`Xem tiến độ của ${user.name}`}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200'
                          }`}
                        >
                          👁
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-slate-400">
                    Chưa có tài khoản học viên (USER) nào để xếp hạng.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-600">
          <span>
            Trang {currentPage} / {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="mr-1">{'<'} Trước</span>
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded-lg border transition cursor-pointer ${
                  currentPage === page
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="mr-1">Sau {'>'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* KHỐI 2: XEM TIẾN ĐỘ CÁ NHÂN CỦA USER ĐANG CHỌN */}
      {selectedUser && (
        <div ref={detailSectionRef} className="space-y-5 pt-2">
          <div className="bg-indigo-600 text-white px-6 py-4 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="text-xl">👁</span>
              <div>
                <h2 className="text-base font-bold tracking-wide uppercase">
                  Xem Tiến Độ Cá Nhân: {selectedUser.name}
                </h2>
                <p className="text-xs text-indigo-100">
                  Hạng #{selectedUser.rank} • {selectedUser.email} • Hoàn thành trung bình{' '}
                  {selectedUser.avgPercent}%
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold bg-white/15 px-3 py-1.5 rounded-lg self-start sm:self-auto">
              Bấm vào dòng user khác ở bảng trên để đổi học viên
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cột trái: ROADMAP */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-5">
                  <span>🗺️</span>
                  <span>ROADMAP</span>
                </h3>

                <div className="space-y-4">
                  {selectedUser.chapters.map((chap) => (
                    <div key={chap.name}>
                      <div className="flex justify-between text-sm font-semibold mb-1.5">
                        <span className="text-slate-700">{chap.name}</span>
                        <span className="text-indigo-600">{chap.percent}%</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-md overflow-hidden">
                        <div
                          className={`h-full rounded-md transition-all duration-500 ${
                            chap.percent === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                          }`}
                          style={{ width: `${chap.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-slate-700">
                <span>Tổng tiến độ trạm:</span>
                <span className="text-indigo-600">
                  {selectedUser.roadmapDone}/{selectedUser.roadmapTotal} trạm (
                  {selectedUser.roadmapPercent}%)
                </span>
              </div>
            </div>

            {/* Cột phải: LÝ THUYẾT */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-5">
                  <span>📚</span>
                  <span>LÝ THUYẾT</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm font-semibold mb-1.5">
                      <span className="text-slate-700">Vocab (Từ vựng)</span>
                      <span className="text-sky-600">
                        {selectedUser.theoryDetail.vocabPercent}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-md overflow-hidden">
                      <div
                        className="h-full bg-sky-500 rounded-md transition-all duration-500"
                        style={{ width: `${selectedUser.theoryDetail.vocabPercent}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm font-semibold mb-1.5">
                      <span className="text-slate-700">Grammar (Ngữ pháp)</span>
                      <span className="text-indigo-600">
                        {selectedUser.theoryDetail.grammarPercent}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-md overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-md transition-all duration-500"
                        style={{ width: `${selectedUser.theoryDetail.grammarPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-600">Câu trả lời đúng:</span>
                    <span className="font-extrabold text-emerald-600">
                      {selectedUser.theoryDetail.correctAnswers}/
                      {selectedUser.theoryDetail.totalQuestions} = {accuracyPercent}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-slate-700">
                <span>Tổng bài học:</span>
                <span className="text-sky-600">
                  {selectedUser.theoryDone}/{selectedUser.theoryTotal} bài (
                  {selectedUser.theoryPercent}%)
                </span>
              </div>
            </div>
          </div>

          {/* KHỐI 3: LỊCH SỬ HOẠT ĐỘNG */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-5">
              <span>📅</span>
              <span>Lịch Sử Hoạt Động</span>
            </h3>

            {loadingLogs ? (
              <p className="text-sm text-slate-400">Đang tải nhật ký hoạt động...</p>
            ) : combinedActivities.length > 0 ? (
              <div className="relative pl-6 border-l-2 border-slate-200 space-y-4">
                {combinedActivities.map((act, idx) => (
                  <div key={idx} className="relative flex items-start gap-3">
                    <span
                      className={`absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                        idx === 0 ? 'bg-indigo-600' : 'bg-slate-400'
                      }`}
                    />
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-bold shrink-0">
                      {act.date}
                    </span>
                    <span className="text-sm text-slate-700 font-medium">
                      <span className="mr-1.5">{renderActivityIcon(act.type)}</span>
                      {act.text}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">Học viên này chưa có lịch sử hoạt động nào.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}