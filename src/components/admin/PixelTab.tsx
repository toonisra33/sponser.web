import { useState } from 'react';
import { Save, Send, Trash2, Code2, Activity } from 'lucide-react';
import { PixelSettings, TrackingEventLog } from '../../types/funnel';
import { ConfirmModal } from '../ConfirmModal';

interface PixelTabProps {
  settings: PixelSettings;
  logs: TrackingEventLog[];
  onSaveSettings: (next: PixelSettings) => void;
  onFireTestEvent: (eventName: string) => void;
  onClearLogs: () => void;
}

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function PixelTab({
  settings,
  logs,
  onSaveSettings,
  onFireTestEvent,
  onClearLogs,
}: PixelTabProps) {
  const [form, setForm] = useState<PixelSettings>(settings);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Left Column: Pixel & Custom Script Form */}
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            เชื่อมต่อ Pixel และระบบติดตามผลโฆษณา
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            ระบบจะยิง Standard Events อัตโนมัติ ได้แก่ <span className="font-mono text-slate-700">PageView</span> เมื่อเปิดหน้าเว็บ, <span className="font-mono text-slate-700">ViewContent</span> และ <span className="font-mono text-slate-700">VideoProgress_25/50/75%</span> เมื่อรับชมวิดีโอ และ <span className="font-mono text-slate-700">Lead</span> เมื่อลงทะเบียนสำเร็จ
          </p>
        </div>

        {/* Platform Toggles */}
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {/* Meta Pixel */}
          <div className="py-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Meta Pixel (Facebook / Instagram)
                </p>
                <p className="text-xs text-slate-500">
                  ติดตาม Conversion สำหรับแคมเปญ Meta Ads
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={form.metaPixelEnabled}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      metaPixelEnabled: e.target.checked,
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-teal-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-teal-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
              </label>
            </div>
            <input
              type="text"
              value={form.metaPixelId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, metaPixelId: e.target.value }))
              }
              placeholder="กรอก Meta Pixel ID เช่น 123456789012345"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          {/* TikTok Pixel */}
          <div className="py-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  TikTok Pixel
                </p>
                <p className="text-xs text-slate-500">
                  ส่งสัญญาณ ViewContent และ SubmitForm / Lead ไปยัง TikTok Ads Manager
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={form.tiktokPixelEnabled}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      tiktokPixelEnabled: e.target.checked,
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-teal-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-teal-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
              </label>
            </div>
            <input
              type="text"
              value={form.tiktokPixelId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, tiktokPixelId: e.target.value }))
              }
              placeholder="กรอก TikTok Pixel ID เช่น C9ABCDEFGHIJKLMNOP"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          {/* GA4 / Google Tag */}
          <div className="py-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  GA4 / Google Tag (gtag.js)
                </p>
                <p className="text-xs text-slate-500">
                  วิเคราะห์พฤติกรรมผู้เข้าชมและ Event ผ่าน Google Analytics 4 หรือ Google Ads
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={form.ga4Enabled}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      ga4Enabled: e.target.checked,
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-teal-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-teal-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
              </label>
            </div>
            <input
              type="text"
              value={form.ga4MeasurementId}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  ga4MeasurementId: e.target.value,
                }))
              }
              placeholder="กรอก Measurement ID เช่น G-XXXXXXXXXX หรือ AW-XXXXXXXXX"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
        </div>

        {/* Custom Scripts */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Code2 className="w-4 h-4 text-teal-700" />
            <span>Custom Scripts (สำหรับเครื่องมือเพิ่มเติม)</span>
          </div>

          <div>
            <label
              htmlFor="custom-head-script"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              โค้ดสำหรับส่วน &lt;head&gt; (เช่น Google Tag Manager, Line Tag)
            </label>
            <textarea
              id="custom-head-script"
              rows={3}
              value={form.customHeadScript}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  customHeadScript: e.target.value,
                }))
              }
              placeholder="<!-- วางสคริปต์ที่ต้องการแทรกใน <head> -->"
              className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="custom-body-script"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              โค้ดสำหรับส่วน &lt;body&gt; (เช่น noscript fallback)
            </label>
            <textarea
              id="custom-body-script"
              rows={3}
              value={form.customBodyScript}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  customBodyScript: e.target.value,
                }))
              }
              placeholder="<!-- วางสคริปต์ที่ต้องการแทรกใน <body> -->"
              className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            บันทึกการตั้งค่า Tracking
          </button>
        </div>
      </form>

      {/* Right Column: Real-time Event Dispatch Log */}
      <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-700 shrink-0" />
              <h2 className="text-base font-semibold text-slate-900">
                บันทึกการยิง Event ล่าสุด
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              อัปเดตแบบเรียลไทม์เมื่อมีการเปิดหน้า ดูวิดีโอ หรือส่งฟอร์ม
            </p>
          </div>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              ล้างบันทึก
            </button>
          )}
        </div>

        {/* Quick Test Dispatch */}
        <div className="pb-4 mb-4 border-b border-slate-200">
          <p className="text-xs font-medium text-slate-600 mb-2">
            ทดสอบยิง Event ทันที:
          </p>
          <div className="flex flex-wrap gap-2">
            {['PageView', 'ViewContent', 'Lead'].map((evt) => (
              <button
                key={evt}
                type="button"
                onClick={() => onFireTestEvent(evt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Send className="w-3 h-3 text-teal-700" />
                {evt}
              </button>
            ))}
          </div>
        </div>

        {/* Event Stream List */}
        <div className="flex-1 overflow-y-auto max-h-[520px] divide-y divide-slate-100">
          {logs.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              ยังไม่มีประวัติการยิง Event ลองกดปุ่มทดสอบด้านบน หรือเล่นวิดีโอบนหน้า Landing Page
            </div>
          ) : (
            logs.map((entry) => (
              <div key={entry.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-teal-800">
                    {entry.eventName}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    {formatTime(entry.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  ปลายทาง: {entry.platforms.join(' · ')}
                </p>
                {Object.keys(entry.payload).length > 0 && (
                  <p className="text-[11px] font-mono text-slate-500 break-all">
                    {JSON.stringify(entry.payload)}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <ConfirmModal
        open={confirmClearOpen}
        title="ล้างประวัติการยิง Event"
        description="คุณต้องการล้างรายการบันทึกการยิง Event ทั้งหมดในกล่องแสดงผลใช่หรือไม่"
        confirmLabel="ล้างบันทึก"
        destructive
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          onClearLogs();
          setConfirmClearOpen(false);
        }}
      />
    </div>
  );
}
