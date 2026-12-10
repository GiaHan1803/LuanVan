import React, { useState, useMemo, useEffect, useCallback } from 'react';
import axiosClient from '../../api/axiosClient';

export default function UserStatistics() {
  const getTodayStr = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const todayStr = getTodayStr();

  const parseLocalDate = (dateStr) => {
    if (!dateStr) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  };

  const formatShortDate = (dateObj) => {
    const d = String(dateObj.getDate()).padStart(2, '0');
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    return `${d}/${m}`;
  };

  const formatFullDate = (dateObj) => {
    const d = String(dateObj.getDate()).padStart(2, '0');
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const y = dateObj.getFullYear();
    return `${d}/${m}/${y}`;
  };

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [summary, setSummary] = useState({ total: 0, active: 0, locked: 0 });
  const [users, setUsers] = useState([]);

  const fetchUserStats = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await axiosClient.get('/auth/admin/stats');
      const data = res.data?.data || { summary: {}, users: [] };
      setSummary({
        total: data.summary?.total || 0,
        active: data.summary?.active || 0,
        locked: data.summary?.locked || 0,
      });
      setUsers(data.users || []);
    } catch (err) {
      console.error('Lỗi tải thống kê người dùng:', err);
      setErrorMsg(err.response?.data?.detail || err.message || 'Không thể tải thống kê người dùng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserStats();
  }, [fetchUserStats]);

  const activePercent = summary.total > 0 ? Math.round((summary.active / summary.total) * 100) : 0;
  const lockedPercent = summary.total > 0 ? Math.round((summary.locked / summary.total) * 100) : 0;

  // Bộ lọc thời gian: 'week' | 'month' | 'year' | 'custom'
  const [filterMode, setFilterMode] = useState('month');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const handleSelectPreset = (mode) => {
    setFilterMode(mode);
    setFromDate('');
    setToDate('');
    setHoveredIndex(null);
  };

  const handleDateChange = (type, value) => {
    let safeValue = value;
    if (safeValue && safeValue > todayStr) {
      safeValue = todayStr;
    }

    let nextFrom = type === 'from' ? safeValue : fromDate;
    let nextTo = type === 'to' ? safeValue : toDate;

    if (nextFrom && nextTo && nextFrom > nextTo) {
      if (type === 'from') nextTo = nextFrom;
      else nextFrom = nextTo;
    }

    setFromDate(nextFrom);
    setToDate(nextTo);
    setHoveredIndex(null);

    if (nextFrom || nextTo) setFilterMode('custom');
    else setFilterMode('month');
  };

  const handleResetFilter = () => {
    setFilterMode('month');
    setFromDate('');
    setToDate('');
    setHoveredIndex(null);
  };

  // Tính dữ liệu biểu đồ từ users[].created_at thật
  const currentChartInfo = useMemo(() => {
    const parsedDates = users
      .map((u) => (u.created_at ? new Date(u.created_at) : null))
      .filter((d) => d && !Number.isNaN(d.getTime()));

    const now = new Date();
    const msPerDay = 1000 * 60 * 60 * 24;

    if (filterMode === 'week') {
      // Tính Thứ 2 đầu tuần hiện tại
      const dayOfWeek = now.getDay(); // 0 = CN, 1 = T2 ...
      const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
      const dayLabels = [
        { short: 'T2', full: 'Thứ 2' },
        { short: 'T3', full: 'Thứ 3' },
        { short: 'T4', full: 'Thứ 4' },
        { short: 'T5', full: 'Thứ 5' },
        { short: 'T6', full: 'Thứ 6' },
        { short: 'T7', full: 'Thứ 7' },
        { short: 'CN', full: 'Chủ nhật' },
      ];

      const items = dayLabels.map((lbl, idx) => {
        const dStart = new Date(monday.getTime() + idx * msPerDay);
        const dEnd = new Date(dStart.getTime() + msPerDay);
        const count = parsedDates.filter((d) => d >= dStart && d < dEnd).length;
        return {
          label: lbl.short,
          fullLabel: `${lbl.full} (${formatFullDate(dStart)})`,
          count,
        };
      });

      return {
        title: `Theo từng ngày trong tuần hiện tại (${formatShortDate(monday)} – ${formatShortDate(
          new Date(monday.getTime() + 6 * msPerDay)
        )})`,
        items,
      };
    }

    if (filterMode === 'month') {
      const year = now.getFullYear();
      const month = now.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const ranges = [
        [1, 7],
        [8, 14],
        [15, 21],
        [22, daysInMonth],
      ];

      const items = ranges.map(([startDay, endDay], idx) => {
        const dStart = new Date(year, month, startDay, 0, 0, 0, 0);
        const dEnd = new Date(year, month, endDay, 23, 59, 59, 999);
        const count = parsedDates.filter((d) => d >= dStart && d <= dEnd).length;
        return {
          label: `Tuần ${idx + 1}`,
          fullLabel: `Tuần ${idx + 1} (${String(startDay).padStart(2, '0')}/${String(
            month + 1
          ).padStart(2, '0')} – ${String(endDay).padStart(2, '0')}/${String(month + 1).padStart(
            2,
            '0'
          )})`,
          count,
        };
      });

      return {
        title: `Theo từng tuần trong tháng ${month + 1}/${year}`,
        items,
      };
    }

    if (filterMode === 'year') {
      const year = now.getFullYear();
      const items = Array.from({ length: 12 }, (_, mIdx) => {
        const count = parsedDates.filter(
          (d) => d.getFullYear() === year && d.getMonth() === mIdx
        ).length;
        return {
          label: `T${mIdx + 1}`,
          fullLabel: `Tháng ${mIdx + 1}/${year}`,
          count,
        };
      });

      return {
        title: `Theo từng tháng trong năm ${year} (T1 – T12)`,
        items,
      };
    }

    // Custom range
    const startObj = parseLocalDate(fromDate) || parseLocalDate(toDate) || parseLocalDate(todayStr);
    const endObjRaw = parseLocalDate(toDate) || parseLocalDate(fromDate) || parseLocalDate(todayStr);
    const todayObj = parseLocalDate(todayStr);

    const start = startObj > todayObj ? todayObj : startObj;
    const end = endObjRaw > todayObj ? todayObj : endObjRaw;
    const realStart = start <= end ? start : end;
    const realEnd = start <= end ? end : start;

    const totalDays = Math.floor((realEnd - realStart) / msPerDay) + 1;
    const bucketsCount = Math.min(6, Math.max(1, totalDays));

    const items = Array.from({ length: bucketsCount }, (_, idx) => {
      const bStartIdx = Math.floor((idx * totalDays) / bucketsCount);
      const bEndIdx = Math.floor(((idx + 1) * totalDays) / bucketsCount) - 1;

      const bStart = new Date(realStart.getTime() + bStartIdx * msPerDay);
      const bEnd = new Date(realStart.getTime() + Math.max(bStartIdx, bEndIdx) * msPerDay);
      const bEndInclusive = new Date(
        bEnd.getFullYear(),
        bEnd.getMonth(),
        bEnd.getDate(),
        23,
        59,
        59,
        999
      );

      const count = parsedDates.filter((d) => d >= bStart && d <= bEndInclusive).length;
      const isSingleDay = bStart.getTime() === bEnd.getTime();
      const shortLabel = isSingleDay
        ? formatShortDate(bStart)
        : `${formatShortDate(bStart)}–${formatShortDate(bEnd)}`;
      const fullLabel = isSingleDay
        ? `Ngày ${formatFullDate(bStart)}`
        : `${formatFullDate(bStart)} – ${formatFullDate(bEnd)}`;

      return { label: shortLabel, fullLabel, count };
    });

    return {
      title: `Khoảng tùy chỉnh (${formatFullDate(realStart)} – ${formatFullDate(realEnd)})`,
      items,
    };
  }, [users, filterMode, fromDate, toDate, todayStr]);

  const chartItems = currentChartInfo.items;
  const totalInPeriod = chartItems.reduce((sum, item) => sum + item.count, 0);
  const maxValue = Math.max(...chartItems.map((d) => d.count), 4);
  const step = maxValue <= 8 ? 2 : maxValue <= 20 ? 5 : maxValue <= 60 ? 15 : 40;
  const yAxisMax = Math.max(step * 4, Math.ceil(maxValue / step) * step);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(yAxisMax * ratio));

  const svgWidth = 760;
  const svgHeight = 250;
  const padLeft = 46;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 36;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const activeItem =
    hoveredIndex !== null && chartItems[hoveredIndex] ? chartItems[hoveredIndex] : null;

  // Danh sách user không hoạt động
  const [inactiveThreshold, setInactiveThreshold] = useState(30);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const filteredInactiveUsers = useMemo(() => {
    return users
      .filter((u) => (u.inactive_days ?? 0) > inactiveThreshold)
      .sort((a, b) => (b.inactive_days ?? 0) - (a.inactive_days ?? 0))
      .map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        lastLogin: u.last_login
          ? formatFullDate(new Date(u.last_login))
          : 'Chưa đăng nhập',
        inactiveDays: u.inactive_days ?? 0,
      }));
  }, [users, inactiveThreshold]);

  const totalInactiveCount = filteredInactiveUsers.length;
  const totalPages = Math.max(1, Math.ceil(filteredInactiveUsers.length / pageSize));
  const paginatedUsers = filteredInactiveUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleSelectThreshold = (days) => {
    setInactiveThreshold(days);
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-indigo-600 font-medium">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mr-3"></div>
        Đang tải thống kê người dùng...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="max-w-xl mx-auto mt-12 bg-white p-6 rounded-2xl border border-rose-200 text-center space-y-4">
        <p className="text-rose-600 font-semibold">{errorMsg}</p>
        <button
          type="button"
          onClick={fetchUserStats}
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
          Thống Kê Người Dùng
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Phân tích trạng thái tài khoản, tốc độ đăng ký mới và mức độ duy trì hoạt động của học viên.
        </p>
      </div>

      {/* HÀNG 1: 3 THẺ TRẠNG THÁI USER */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">Tổng user</p>
            <p className="text-3xl font-extrabold text-slate-800 mt-2">{summary.total}</p>
            <span className="inline-block mt-2 text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
              100%
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl">
            👥
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">Đang active</p>
            <p className="text-3xl font-extrabold text-emerald-600 mt-2">{summary.active}</p>
            <span className="inline-block mt-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              {activePercent}%
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl">
            ✅
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">Bị khóa</p>
            <p className="text-3xl font-extrabold text-rose-600 mt-2">{summary.locked}</p>
            <span className="inline-block mt-2 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full">
              {lockedPercent}%
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl">
            🚫
          </div>
        </div>
      </div>

      {/* HÀNG 2: BIỂU ĐỒ USER MỚI ĐĂNG KÝ THEO THỜI GIAN */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span>📊</span>
              <span>User mới đăng ký theo thời gian</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{currentChartInfo.title}</p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 block">Tổng trong kỳ</span>
            <span className="text-lg font-extrabold text-indigo-600">+{totalInPeriod} user</span>
          </div>
        </div>

        <div className="mt-4 mb-5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Chế độ xem:</span>
            <div className="inline-flex border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
              {[
                { key: 'week', label: 'Tuần' },
                { key: 'month', label: 'Tháng' },
                { key: 'year', label: 'Năm' },
              ].map((tab) => {
                const isSelected = filterMode === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handleSelectPreset(tab.key)}
                    className={`px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer border-r last:border-r-0 border-slate-200 ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {filterMode === 'custom' && (
              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                Đang dùng khoảng ngày tùy chỉnh
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Hoặc khoảng ngày:</span>
            <label className="flex items-center gap-1.5 text-slate-600 font-medium">
              <span>Từ</span>
              <input
                type="date"
                value={fromDate}
                max={toDate || todayStr}
                onChange={(e) => handleDateChange('from', e.target.value)}
                className={`px-2.5 py-1.5 rounded-lg border text-slate-700 focus:outline-none focus:border-indigo-600 ${
                  filterMode === 'custom'
                    ? 'border-indigo-400 bg-indigo-50/30'
                    : 'border-slate-200 bg-slate-50/70'
                }`}
              />
            </label>

            <label className="flex items-center gap-1.5 text-slate-600 font-medium">
              <span>Đến</span>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                max={todayStr}
                onChange={(e) => handleDateChange('to', e.target.value)}
                className={`px-2.5 py-1.5 rounded-lg border text-slate-700 focus:outline-none focus:border-indigo-600 ${
                  filterMode === 'custom'
                    ? 'border-indigo-400 bg-indigo-50/30'
                    : 'border-slate-200 bg-slate-50/70'
                }`}
              />
            </label>

            {(filterMode === 'custom' || filterMode !== 'month') && (
              <button
                type="button"
                onClick={handleResetFilter}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 font-semibold transition cursor-pointer"
              >
                Đặt lại
              </button>
            )}
          </div>
        </div>

        <div className="mb-3 min-h-7 flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
          {activeItem ? (
            <>
              <span className="font-semibold text-slate-700">{activeItem.fullLabel}</span>
              <span className="font-bold text-indigo-600">
                {activeItem.count} đăng ký mới (
                {totalInPeriod > 0 ? Math.round((activeItem.count / totalInPeriod) * 100) : 0}% kỳ)
              </span>
            </>
          ) : (
            <span className="text-slate-400">
              Di chuột vào từng cột để xem chi tiết số lượng và tỉ trọng trong kỳ
            </span>
          )}
        </div>

        <div className="w-full overflow-x-auto border border-slate-200/80 rounded-xl bg-slate-50/30 p-3">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full min-w-[540px] h-64 select-none"
            role="img"
            aria-label="Biểu đồ cột vuông vức user mới đăng ký theo thời gian"
          >
            {yTicks.map((tick, idx) => {
              const y = padTop + plotHeight - (tick / yAxisMax) * plotHeight;
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgWidth - padRight}
                    y2={y}
                    stroke={idx === 0 ? '#94a3b8' : '#e2e8f0'}
                    strokeWidth={idx === 0 ? 1.5 : 1}
                    strokeDasharray={idx === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[11px] font-semibold"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            <line
              x1={padLeft}
              y1={padTop - 4}
              x2={padLeft}
              y2={padTop + plotHeight}
              stroke="#94a3b8"
              strokeWidth={1.5}
            />

            {chartItems.map((item, i) => {
              const slotWidth = plotWidth / chartItems.length;
              const barWidth = Math.min(54, Math.max(24, slotWidth * 0.44));
              const barHeight = (item.count / yAxisMax) * plotHeight;
              const x = padLeft + i * slotWidth + (slotWidth - barWidth) / 2;
              const y = padTop + plotHeight - barHeight;
              const isHovered = hoveredIndex === i;

              return (
                <g
                  key={`${item.label}-${i}`}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={padLeft + i * slotWidth}
                    y={padTop}
                    width={slotWidth}
                    height={plotHeight}
                    fill="transparent"
                  />

                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(barHeight, 2)}
                    rx={2}
                    ry={2}
                    className={`transition-colors duration-150 ${
                      isHovered ? 'fill-indigo-700' : 'fill-indigo-600'
                    }`}
                    stroke={isHovered ? '#312e81' : 'none'}
                    strokeWidth={isHovered ? 1.5 : 0}
                  />

                  <text
                    x={x + barWidth / 2}
                    y={y - 7}
                    textAnchor="middle"
                    className={`text-[11px] font-bold transition-colors ${
                      isHovered ? 'fill-indigo-700' : 'fill-slate-700'
                    }`}
                  >
                    {item.count}
                  </text>

                  <text
                    x={x + barWidth / 2}
                    y={padTop + plotHeight + 20}
                    textAnchor="middle"
                    className={`text-[10.5px] font-bold ${
                      isHovered ? 'fill-indigo-700' : 'fill-slate-600'
                    }`}
                  >
                    {item.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* HÀNG 3: USER KHÔNG HOẠT ĐỘNG */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span>😴</span>
            <span>User không hoạt động ({inactiveThreshold} ngày chưa đăng nhập)</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-5">
          <span className="text-xs font-semibold text-slate-500 mr-1">Bộ lọc:</span>
          {[7, 14, 30, 90].map((days) => {
            const active = inactiveThreshold === days;
            return (
              <button
                key={days}
                type="button"
                onClick={() => handleSelectThreshold(days)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {days} ngày {active ? '✓' : ''}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-xs font-bold uppercase text-slate-500">
                <th className="py-3 px-4 w-14">#</th>
                <th className="py-3 px-4">Tên user</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Login cuối</th>
                <th className="py-3 px-4 text-right">Số ngày</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user, index) => (
                  <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">
                      {(currentPage - 1) * pageSize + index + 1}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{user.name}</td>
                    <td className="py-3 px-4 text-slate-500">{user.email}</td>
                    <td className="py-3 px-4 text-slate-600 font-medium">{user.lastLogin}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200/60">
                        {user.inactiveDays} ngày
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-slate-400">
                    Không có user nào không hoạt động trên {inactiveThreshold} ngày.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-amber-800 bg-amber-50/80 px-4 py-3 rounded-xl border border-amber-200/70">
          <span>⚠️</span>
          <span>
            Có <strong>{totalInactiveCount} user</strong> không hoạt động trên {inactiveThreshold} ngày
          </span>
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
    </div>
  );
}