import { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Trash2,
  Check,
  Filter,
} from 'lucide-react';
import { Lead, LeadStatus } from '../../types/funnel';
import { LEAD_STATUSES, dataService } from '../../services/dataService';
import { ConfirmModal } from '../ConfirmModal';

interface LeadsTabProps {
  leads: Lead[];
  onUpdateLead: (
    id: string,
    patch: Partial<Pick<Lead, 'status' | 'notes'>>
  ) => void;
  onDeleteLead: (id: string) => void;
  onSeedSampleLeads?: () => void;
  seeding?: boolean;
  onNotify: (type: 'success' | 'info' | 'error', title: string, message?: string) => void;
}

type DateRangeFilter = 'all' | 'today' | '7d' | '30d';

const STATUS_STYLE_MAP: Record<LeadStatus, string> = {
  ใหม่: 'text-slate-800 bg-slate-100 border-slate-300',
  ติดต่อแล้ว: 'text-sky-800 bg-sky-50 border-sky-200',
  สนใจ: 'text-amber-800 bg-amber-50 border-amber-200',
  นัดหมายแล้ว: 'text-teal-800 bg-teal-50 border-teal-200',
  ปิดการขาย: 'text-emerald-800 bg-emerald-50 border-emerald-200',
};

function formatThaiDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function LeadsTab({
  leads,
  onUpdateLead,
  onDeleteLead,
  onSeedSampleLeads,
  seeding = false,
  onNotify,
}: LeadsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();

    return leads.filter((lead) => {
      if (statusFilter !== 'all' && lead.status !== statusFilter) {
        return false;
      }

      if (dateFilter !== 'all') {
        const createdMs = new Date(lead.createdAt).getTime();
        if (dateFilter === 'today' && createdMs < startOfToday) return false;
        if (
          dateFilter === '7d' &&
          createdMs < now.getTime() - 7 * 24 * 60 * 60 * 1000
        ) {
          return false;
        }
        if (
          dateFilter === '30d' &&
          createdMs < now.getTime() - 30 * 24 * 60 * 60 * 1000
        ) {
          return false;
        }
      }

      if (q) {
        const haystack = [
          lead.fullName,
          lead.phone,
          lead.lineOrEmail,
          lead.utm_source,
          lead.utm_medium,
          lead.utm_campaign,
          lead.notes,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [leads, searchQuery, statusFilter, dateFilter]);

  const handleSaveNote = (lead: Lead) => {
    const nextNote = draftNotes[lead.id] ?? lead.notes;
    onUpdateLead(lead.id, { notes: nextNote });
    setDraftNotes((prev) => {
      const copy = { ...prev };
      delete copy[lead.id];
      return copy;
    });
    onNotify('success', 'บันทึกโน้ตแล้ว', `อัปเดตบันทึกของ ${lead.fullName}`);
  };

  const handleExportCsv = () => {
    if (filteredLeads.length === 0) {
      onNotify('info', 'ไม่มีรายชื่อให้ส่งออก', 'กรุณาปรับเงื่อนไขตัวกรองก่อนส่งออก CSV');
      return;
    }
    dataService.exportLeadsToCSV(filteredLeads);
    onNotify(
      'success',
      'ส่งออกไฟล์ CSV เรียบร้อย',
      `ดาวน์โหลด ${filteredLeads.length} รายชื่อ (รองรับภาษาไทยใน Excel)`
    );
  };

  return (
    <div className="space-y-4">
      {/* Toolbar: Search, Status Filter, Date Filter, Export CSV */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อ, เบอร์โทร, Line, UTM หรือโน้ต..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              aria-label="กรองตามสถานะ"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-teal-600"
            >
              <option value="all">สถานะทั้งหมด</option>
              {LEAD_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="กรองตามช่วงเวลา"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateRangeFilter)}
            className="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-teal-600"
          >
            <option value="all">ทุกช่วงเวลา</option>
            <option value="today">วันนี้</option>
            <option value="7d">7 วันล่าสุด</option>
            <option value="30d">30 วันล่าสุด</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary line */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span className="tabular-nums">
          แสดง {filteredLeads.length} จากทั้งหมด {leads.length} รายชื่อ
        </span>
        {(searchQuery || statusFilter !== 'all' || dateFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setDateFilter('all');
            }}
            className="text-teal-700 hover:text-teal-900 font-medium cursor-pointer"
          >
            ล้างตัวกรอง
          </button>
        )}
      </div>

      {/* Table Container */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredLeads.length === 0 ? (
          <div className="py-16 px-4 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-800">
              {leads.length === 0
                ? 'ยังไม่มีรายชื่อผู้ลงทะเบียนในฐานข้อมูล Firebase'
                : 'ไม่พบรายชื่อที่ตรงกับเงื่อนไขการค้นหา'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {leads.length === 0
                ? 'เมื่อมีผู้เข้าชมกรอกแบบฟอร์มบนหน้า Landing Page รายชื่อจะแสดงที่นี่แบบเรียลไทม์ หรือคุณสามารถเติมข้อมูลตัวอย่างเพื่อทดสอบระบบได้'
                : 'ลองเปลี่ยนคำค้นหาหรือปรับตัวกรองสถานะและช่วงเวลา'}
            </p>
            {leads.length === 0 && onSeedSampleLeads && (
              <div className="pt-2">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={onSeedSampleLeads}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {seeding
                    ? 'กำลังเพิ่มข้อมูลตัวอย่าง...'
                    : 'เพิ่มข้อมูลตัวอย่าง 6 รายการลง Firestore'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[960px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">วัน-เวลา</th>
                  <th className="py-3 px-4 whitespace-nowrap">ผู้ลงทะเบียน / ช่องทางติดต่อ</th>
                  <th className="py-3 px-4 whitespace-nowrap">เวลาสะดวก</th>
                  <th className="py-3 px-4 whitespace-nowrap">UTM Tracking</th>
                  <th className="py-3 px-4 whitespace-nowrap">% ดูวิดีโอ</th>
                  <th className="py-3 px-4 whitespace-nowrap">สถานะ</th>
                  <th className="py-3 px-4 whitespace-nowrap">บันทึกโน้ต</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredLeads.map((lead) => {
                  const currentNote =
                    draftNotes[lead.id] !== undefined
                      ? draftNotes[lead.id]
                      : lead.notes;
                  const noteDirty =
                    draftNotes[lead.id] !== undefined &&
                    draftNotes[lead.id] !== lead.notes;

                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-slate-50/80 transition-colors align-top"
                    >
                      {/* Timestamp */}
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        {formatThaiDateTime(lead.createdAt)}
                      </td>

                      {/* Contact Info */}
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">
                          {lead.fullName}
                        </p>
                        <p className="text-xs font-mono tabular-nums text-slate-600 mt-0.5">
                          {lead.phone}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 break-all">
                          {lead.lineOrEmail}
                        </p>
                      </td>

                      {/* Preferred Slot */}
                      <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {lead.contactSlot}
                      </td>

                      {/* UTM */}
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <p className="font-medium text-slate-800">
                          {lead.utm_source || 'direct'}
                        </p>
                        <p className="text-slate-500 mt-0.5 truncate max-w-[160px]">
                          {lead.utm_medium || '-'} / {lead.utm_campaign || '-'}
                        </p>
                      </td>

                      {/* Watch Percent */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-teal-600 rounded-full"
                              style={{ width: `${lead.watchPercent}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono tabular-nums font-medium text-slate-800">
                            {lead.watchPercent}%
                          </span>
                        </div>
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`เปลี่ยนสถานะของ ${lead.fullName}`}
                          value={lead.status}
                          onChange={(e) => {
                            const nextStatus = e.target.value as LeadStatus;
                            onUpdateLead(lead.id, { status: nextStatus });
                            onNotify(
                              'success',
                              'อัปเดตสถานะแล้ว',
                              `${lead.fullName} → ${nextStatus}`
                            );
                          }}
                          className={`px-2.5 py-1.5 text-xs font-medium border rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500/25 ${
                            STATUS_STYLE_MAP[lead.status]
                          }`}
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-white text-slate-900">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Editable Note */}
                      <td className="py-3.5 px-4 min-w-[230px]">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            maxLength={1000}
                            value={currentNote}
                            onChange={(e) =>
                              setDraftNotes((prev) => ({
                                ...prev,
                                [lead.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && noteDirty) {
                                handleSaveNote(lead);
                              }
                            }}
                            placeholder="เพิ่มบันทึกการติดตาม..."
                            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                          />
                          {noteDirty && (
                            <button
                              type="button"
                              onClick={() => handleSaveNote(lead)}
                              aria-label="บันทึกโน้ต"
                              className="p-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors cursor-pointer shrink-0"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Delete */}
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(lead)}
                          aria-label={`ลบรายชื่อ ${lead.fullName}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="ยืนยันการลบรายชื่อ"
        description={
          deleteTarget
            ? `คุณต้องการลบข้อมูลของ "${deleteTarget.fullName}" ออกจากระบบใช่หรือไม่ การดำเนินการนี้ไม่สามารถย้อนกลับได้`
            : ''
        }
        confirmLabel="ลบรายชื่อ"
        cancelLabel="ยกเลิก"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteLead(deleteTarget.id);
            onNotify('info', 'ลบรายชื่อแล้ว', `ลบข้อมูลของ ${deleteTarget.fullName} เรียบร้อย`);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
