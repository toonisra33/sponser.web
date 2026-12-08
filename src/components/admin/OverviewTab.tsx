import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Lead } from '../../types/funnel';

interface OverviewTabProps {
  leads: Lead[];
}

const PIE_COLORS = ['#0D9488', '#0F172A', '#0284C7', '#D97706', '#64748B', '#14B8A6'];

function isSameLocalDate(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function OverviewTab({ leads }: OverviewTabProps) {
  const stats = useMemo(() => {
    const today = new Date();
    const total = leads.length;
    const todayCount = leads.filter((l) =>
      isSameLocalDate(new Date(l.createdAt), today)
    ).length;
    const watched50 = leads.filter((l) => l.watchPercent >= 50).length;
    const watched50Rate =
      total > 0 ? Math.round((watched50 / total) * 100) : 0;
    const bookedOrClosed = leads.filter(
      (l) => l.status === 'นัดหมายแล้ว' || l.status === 'ปิดการขาย'
    ).length;
    const conversionRate =
      total > 0 ? Math.round((bookedOrClosed / total) * 100) : 0;

    return {
      total,
      todayCount,
      watched50,
      watched50Rate,
      bookedOrClosed,
      conversionRate,
    };
  }, [leads]);

  const dailyTrendData = useMemo(() => {
    const result: { label: string; count: number }[] = [];
    const formatter = new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
    });

    for (let i = 6; i >= 0; i--) {
      const target = new Date();
      target.setHours(0, 0, 0, 0);
      target.setDate(target.getDate() - i);
      const count = leads.filter((l) =>
        isSameLocalDate(new Date(l.createdAt), target)
      ).length;
      result.push({
        label: formatter.format(target),
        count,
      });
    }
    return result;
  }, [leads]);

  const utmBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    leads.forEach((lead) => {
      const src = (lead.utm_source || 'direct').toLowerCase();
      map.set(src, (map.get(src) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [leads]);

  const kpis = [
    {
      label: 'ผู้ลงทะเบียนทั้งหมด',
      value: stats.total.toLocaleString('th-TH'),
      detail: 'รายชื่อสะสมในระบบทั้งหมด',
    },
    {
      label: 'ลงทะเบียนวันนี้',
      value: stats.todayCount.toLocaleString('th-TH'),
      detail: 'รายชื่อใหม่ภายในวันนี้',
    },
    {
      label: 'ดูวิดีโอ ≥ 50%',
      value: stats.watched50.toLocaleString('th-TH'),
      detail: `คิดเป็น ${stats.watched50Rate}% ของทั้งหมด`,
    },
    {
      label: 'นัดหมาย / ปิดการขาย',
      value: stats.bookedOrClosed.toLocaleString('th-TH'),
      detail: `อัตราแปลงผล ${stats.conversionRate}%`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-slate-200 rounded-xl p-5"
          >
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900 font-mono tabular-nums tracking-tight">
              {kpi.value}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              {kpi.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Registration Trend Bar Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              แนวโน้มการลงทะเบียนรายวัน (7 วันล่าสุด)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              จำนวนรายชื่อผู้ลงทะเบียนแยกตามวันที่บันทึกข้อมูล
            </p>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dailyTrendData}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value} รายชื่อ`, 'ผู้ลงทะเบียน']}
                />
                <Bar
                  dataKey="count"
                  fill="#0D9488"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* UTM Source Breakdown Pie Chart */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              สัดส่วนแหล่งที่มา (UTM Source)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              แยกตามพารามิเตอร์ utm_source ของผู้ลงทะเบียน
            </p>
          </div>

          {utmBreakdown.length === 0 ? (
            <div className="h-[280px] flex items-center justify-center text-sm text-slate-500">
              ยังไม่มีข้อมูลแหล่งที่มา
            </div>
          ) : (
            <div className="flex flex-col">
              <div className="h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={utmBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={84}
                      paddingAngle={2}
                    >
                      {utmBreakdown.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        border: 'none',
                        borderRadius: '10px',
                        color: '#F8FAFC',
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => [`${value} รายชื่อ`, String(name)]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Clean Tabular Legend */}
              <div className="mt-2 pt-3 border-t border-slate-100 space-y-2">
                {utmBreakdown.map((item, idx) => {
                  const pct =
                    stats.total > 0
                      ? Math.round((item.value / stats.total) * 100)
                      : 0;
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{
                            backgroundColor:
                              PIE_COLORS[idx % PIE_COLORS.length],
                          }}
                        />
                        <span className="font-medium text-slate-700 truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums text-slate-600 shrink-0">
                        {item.value} ราย ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
