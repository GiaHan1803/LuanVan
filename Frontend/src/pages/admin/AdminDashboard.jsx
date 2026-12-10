import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  const [stats, setStats] = useState({
    totalUsers: 0,
    userGrowth: 0,
    totalStations: 0,
    totalChapters: 0,
    totalLessons: 0,
    totalTopics: 0,
    totalQuestions: 0,
    learningQuestions: 0,
    exerciseQuestions: 0,
  });

  const [completionRates, setCompletionRates] = useState({
    roadmap: 0,
    theory: 0,
    averageScore: 0,
  });

  const [unlearnedContents, setUnlearnedContents] = useState([]);
  const [topUsers, setTopUsers] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [userRes, exerciseRes, learningRes] = await Promise.all([
        axiosClient.get('/auth/admin/stats'),
        axiosClient.get('/exercise/admin/stats'),
        axiosClient.get('/learning/admin/stats'),
      ]);

      const userData = userRes.data?.data || { summary: {}, users: [] };
      const exerciseData = exerciseRes.data || {};
      const learningData = learningRes.data || {};

      const users = userData.users || [];
      const userIdSet = new Set(users.map((u) => u.id));

      const chapters = exerciseData.chapters || [];
      const stations = exerciseData.stations || [];
      const exerciseProgress = (exerciseData.progress || []).filter((p) =>
        userIdSet.has(p.user_id)
      );

      const topics = learningData.topics || [];
      const lessons = learningData.lessons || [];
      const lessonProgress = (learningData.lesson_progress || []).filter((p) =>
        userIdSet.has(p.id_user)
      );
      const questionProgress = (learningData.question_progress || []).filter((q) =>
        userIdSet.has(q.id_user)
      );

      const totalUsers = userData.summary?.total || users.length;
      const totalStations = exerciseData.total_stations || stations.length;
      const totalChapters = exerciseData.total_chapters || chapters.length;
      const totalLessons = learningData.total_lessons || lessons.length;
      const totalTopics = learningData.total_topics || topics.length;
      const learningQuestions = learningData.total_questions || 0;
      const exerciseQuestions = exerciseData.total_questions || 0;

      // 1. KPI
      setStats({
        totalUsers,
        userGrowth: userData.summary?.user_growth || 0,
        totalStations,
        totalChapters,
        totalLessons,
        totalTopics,
        totalQuestions: learningQuestions + exerciseQuestions,
        learningQuestions,
        exerciseQuestions,
      });

      // 2. Tính tiến độ theo từng USER
      const roadmapByUser = new Map();
      const completedStationIds = new Set();
      exerciseProgress.forEach((p) => {
        roadmapByUser.set(p.user_id, (roadmapByUser.get(p.user_id) || 0) + 1);
        completedStationIds.add(p.lesson_id);
      });

      const theoryByUser = new Map();
      const completedLessonIds = new Set();
      lessonProgress.forEach((p) => {
        theoryByUser.set(p.id_user, (theoryByUser.get(p.id_user) || 0) + 1);
        completedLessonIds.add(p.id_bai_hoc);
      });

      const correctQByUser = new Map();
      questionProgress.forEach((q) => {
        correctQByUser.set(q.id_user, (correctQByUser.get(q.id_user) || 0) + 1);
      });

      // 3. Tỉ lệ hoàn thành trung bình toàn hệ thống (chỉ tính trên USER)
      const roadmapRate =
        totalUsers > 0 && totalStations > 0
          ? Math.round((exerciseProgress.length / (totalUsers * totalStations)) * 100)
          : 0;
      const theoryRate =
        totalUsers > 0 && totalLessons > 0
          ? Math.round((lessonProgress.length / (totalUsers * totalLessons)) * 100)
          : 0;
      const averageScore =
        totalUsers > 0 && learningQuestions > 0
          ? Math.round((questionProgress.length / (totalUsers * learningQuestions)) * 100)
          : 0;

      setCompletionRates({
        roadmap: Math.min(100, roadmapRate),
        theory: Math.min(100, theoryRate),
        averageScore: Math.min(100, averageScore),
      });

      // 4. Nội dung chưa có USER nào hoàn thành
      const chapterIndexMap = new Map(chapters.map((c, idx) => [c.id, c.order_index || idx + 1]));
      const topicIndexMap = new Map(topics.map((t, idx) => [t.id, idx + 1]));

      const unlearnedStations = stations
        .filter((s) => !completedStationIds.has(s.id))
        .map((s) => ({
          id: `station-${s.id}`,
          type: 'station',
          name: s.title,
          category: `Ch.${chapterIndexMap.get(s.chapter_id) || '?'}`,
          link: '/admin/exercises',
        }));

      const unlearnedLessons = lessons
        .filter((l) => !completedLessonIds.has(l.id))
        .map((l) => ({
          id: `lesson-${l.id}`,
          type: 'lesson',
          name: l.tieu_de,
          category: `CĐ.${topicIndexMap.get(l.id_chude) || '?'}`,
          link: '/admin/content',
        }));

      setUnlearnedContents([...unlearnedStations, ...unlearnedLessons]);

      // 5. Top 5 User Xuất Sắc
      const ranked = users
        .map((u) => {
          const rDone = roadmapByUser.get(u.id) || 0;
          const tDone = theoryByUser.get(u.id) || 0;
          const rPct = totalStations > 0 ? Math.round((rDone / totalStations) * 100) : 0;
          const tPct = totalLessons > 0 ? Math.round((tDone / totalLessons) * 100) : 0;
          const avgPct = Math.round((rPct + tPct) / 2);
          return {
            id: u.id,
            name: u.name,
            email: u.email,
            progress: avgPct,
          };
        })
        .sort((a, b) => b.progress - a.progress)
        .slice(0, 5)
        .map((u, idx) => ({ ...u, rank: idx + 1 }));

      setTopUsers(ranked);
      setLastUpdated(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.error('Lỗi tải Dashboard:', err);
      setErrorMsg(err.response?.data?.detail || err.message || 'Không thể tải dữ liệu Dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const renderRankBadge = (rank) => {
    if (rank === 1) return <span className="text-lg">🥇</span>;
    if (rank === 2) return <span className="text-lg">🥈</span>;
    if (rank === 3) return <span className="text-lg">🥉</span>;
    return (
      <span className="w-6 h-6 inline-flex items-center justify-center rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
        {rank}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-indigo-600 font-medium">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mr-3"></div>
        Đang tải dữ liệu thống kê...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="max-w-xl mx-auto mt-12 bg-white p-6 rounded-2xl border border-rose-200 text-center space-y-4">
        <p className="text-rose-600 font-semibold">{errorMsg}</p>
        <button
          type="button"
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 cursor-pointer"
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Dashboard Tổng Quan
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Theo dõi tình hình học tập, nội dung bài giảng và xếp hạng người dùng trên hệ thống.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-500 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs self-start">
          Cập nhật lần cuối: {lastUpdated ? `Hôm nay, ${lastUpdated}` : 'Hôm nay'}
        </div>
      </div>

      {/* HÀNG 1: 4 THẺ KPI TỔNG QUAN */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">Tổng User</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl">
              👥
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800">{stats.totalUsers}</span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                stats.userGrowth >= 0
                  ? 'text-emerald-600 bg-emerald-50'
                  : 'text-rose-600 bg-rose-50'
              }`}
            >
              {stats.userGrowth >= 0 ? `↑ ${stats.userGrowth}%` : `↓ ${Math.abs(stats.userGrowth)}%`} tháng này
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">Tài khoản học viên (USER)</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">Trạm Bài Tập</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl">
              🗺️
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800">{stats.totalStations}</span>
            <span className="text-xs font-medium text-slate-500">trạm luyện tập</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">
            Thuộc <span className="text-indigo-600 font-semibold">{stats.totalChapters} chương</span> lộ trình
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">Bài Học Lý Thuyết</span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center text-xl">
              📚
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800">{stats.totalLessons}</span>
            <span className="text-xs font-medium text-slate-500">bài giảng</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">
            Chia thành <span className="text-sky-600 font-semibold">{stats.totalTopics} chủ đề</span>
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">Ngân Hàng Câu Hỏi</span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl">
              ❓
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-800">{stats.totalQuestions}</span>
            <span className="text-xs font-medium text-slate-500">câu hỏi</span>
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs font-medium text-slate-500">
            <span>• {stats.learningQuestions} learning</span>
            <span>• {stats.exerciseQuestions} exercise</span>
          </div>
        </div>
      </div>

      {/* HÀNG 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Card: Tỉ lệ hoàn thành chung */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <span>📊</span>
                <span>Tỉ lệ hoàn thành chung</span>
              </h2>
              <span className="text-xs text-slate-400 font-medium">Trung bình toàn hệ thống</span>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm font-semibold mb-1.5">
                  <span className="text-slate-700">Roadmap (Trạm bài tập)</span>
                  <span className="text-indigo-600">{completionRates.roadmap}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${completionRates.roadmap}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold mb-1.5">
                  <span className="text-slate-700">Lý thuyết (Bài học)</span>
                  <span className="text-sky-600">{completionRates.theory}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all duration-500"
                    style={{ width: `${completionRates.theory}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold mb-1.5">
                  <span className="text-slate-700">Trung bình câu trả lời đúng (Lý thuyết)</span>
                  <span className="text-emerald-600">{completionRates.averageScore}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${completionRates.averageScore}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card: Nội dung chưa ai học */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <span>🚫</span>
                <span>Nội dung chưa ai học</span>
              </h2>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/60">
                {unlearnedContents.length > 0 ? 'Cần chú ý' : 'Tốt'}
              </span>
            </div>

            {unlearnedContents.length > 0 ? (
              <>
                <div className="overflow-x-auto border border-slate-100 rounded-xl max-h-80 overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-slate-50">
                      <tr className="border-b border-slate-100 text-xs font-bold uppercase text-slate-500">
                        <th className="py-3 px-4">Loại</th>
                        <th className="py-3 px-4">Tên nội dung</th>
                        <th className="py-3 px-4">Chương / CĐ</th>
                        <th className="py-3 px-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {unlearnedContents.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap">
                            {item.type === 'station' ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700">
                                🗺️ Trạm
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700">
                                📚 Bài
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-700">{item.name}</td>
                          <td className="py-3 px-4 text-slate-500 font-medium">{item.category}</td>
                          <td className="py-3 px-4 text-right">
                            <Link
                              to={item.link}
                              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                            >
                              Kiểm tra →
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-amber-700 bg-amber-50/70 px-3.5 py-2.5 rounded-xl border border-amber-100">
                  <span>⚠️</span>
                  <span>
                    Có <strong>{unlearnedContents.length} nội dung</strong> chưa có user nào hoàn thành. Hãy kiểm tra độ khó hoặc vị trí hiển thị.
                  </span>
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-sm text-emerald-600 font-medium bg-emerald-50/50 rounded-xl border border-emerald-100">
                🎉 Tất cả trạm bài tập và bài học lý thuyết đều đã có học viên hoàn thành!
              </div>
            )}
          </div>
        </div>

        {/* CỘT PHẢI: TOP 5 USER */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span>🏆</span>
              <span>Top 5 User Xuất Sắc</span>
            </h2>
            <Link
              to="/admin/leaderboardmanagement"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Xem tất cả
            </Link>
          </div>

          {topUsers.length > 0 ? (
            <div className="space-y-4">
              {topUsers.map((user) => (
                <div
                  key={user.id}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/40 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-7 flex justify-center shrink-0">
                        {renderRankBadge(user.rank)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800 leading-tight">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-400">{user.email}</p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-indigo-600">
                      {user.progress}%
                    </span>
                  </div>

                  <div className="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        user.rank === 1
                          ? 'bg-amber-400'
                          : user.rank === 2
                          ? 'bg-indigo-500'
                          : user.rank === 3
                          ? 'bg-sky-500'
                          : 'bg-slate-400'
                      }`}
                      style={{ width: `${user.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-slate-400">
              Chưa có tài khoản học viên nào trên hệ thống.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}