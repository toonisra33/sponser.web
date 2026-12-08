import { useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { CMSContent, VideoType } from '../../types/funnel';
import { ConfirmModal } from '../ConfirmModal';

interface CmsTabProps {
  cms: CMSContent;
  onSaveCms: (next: CMSContent) => void;
  onResetCms: () => void;
}

const VIDEO_TYPES: { value: VideoType; label: string; hint: string }[] = [
  {
    value: 'demo',
    label: 'Demo Player ในตัว (ทดสอบได้ทันที)',
    hint: 'ไม่จำเป็นต้องใส่ลิงก์ เหมาะสำหรับทดสอบ Watch Progress 25%/50%/75%',
  },
  {
    value: 'youtube',
    label: 'YouTube URL',
    hint: 'ตัวอย่าง: https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    value: 'vimeo',
    label: 'Vimeo URL',
    hint: 'ตัวอย่าง: https://vimeo.com/123456789',
  },
  {
    value: 'mp4',
    label: 'ไฟล์วิดีโอ MP4 ตรง (Direct URL)',
    hint: 'ตัวอย่าง: https://example.com/video/presentation.mp4',
  },
];

export function CmsTab({ cms, onSaveCms, onResetCms }: CmsTabProps) {
  const [form, setForm] = useState<CMSContent>(cms);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const selectedVideoMeta =
    VIDEO_TYPES.find((v) => v.value === form.videoType) ?? VIDEO_TYPES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCms(form);
  };

  const updateTakeaway = (
    index: number,
    field: 'title' | 'description',
    value: string
  ) => {
    setForm((prev) => {
      const next = [...prev.takeaways];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, takeaways: next };
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* Section 1: Brand & Hero */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          1. ข้อมูลแบรนด์และส่วนหัว (Hero Section)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="cms-brand"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              ชื่อแบรนด์ / ชื่อโปรเจกต์
            </label>
            <input
              id="cms-brand"
              type="text"
              value={form.brandName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, brandName: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="cms-eyebrow"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              ข้อความเกริ่นนำด้านบนพาดหัว
            </label>
            <input
              id="cms-eyebrow"
              type="text"
              value={form.heroEyebrow}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, heroEyebrow: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="cms-headline"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            พาดหัวหลัก (หลีกเลี่ยงคำต้องห้ามเชิงโฆษณา เช่น รวยเร็ว การันตีรายได้)
          </label>
          <input
            id="cms-headline"
            type="text"
            value={form.heroHeadline}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, heroHeadline: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label
            htmlFor="cms-subheadline"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            พาดหัวรอง (คำอธิบายเชิงการศึกษา)
          </label>
          <textarea
            id="cms-subheadline"
            rows={3}
            value={form.heroSubheadline}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, heroSubheadline: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {/* Section 2: Video Source */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          2. ตั้งค่าวิดีโอบรรยาย (16:9 VSL Player)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="cms-video-type"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              ประเภทแหล่งวิดีโอ
            </label>
            <select
              id="cms-video-type"
              value={form.videoType}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  videoType: e.target.value as VideoType,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            >
              {VIDEO_TYPES.map((vt) => (
                <option key={vt.value} value={vt.value}>
                  {vt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="cms-video-duration"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              ความยาววิดีโอ (นาที)
            </label>
            <input
              id="cms-video-duration"
              type="number"
              min={1}
              max={180}
              value={form.videoDurationMinutes}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  videoDurationMinutes: Math.max(1, Number(e.target.value) || 1),
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="cms-video-url"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            ลิงก์วิดีโอ ({selectedVideoMeta.label})
          </label>
          <input
            id="cms-video-url"
            type="url"
            disabled={form.videoType === 'demo'}
            value={form.videoUrl}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, videoUrl: e.target.value }))
            }
            placeholder={selectedVideoMeta.hint}
            className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600 disabled:bg-slate-100 disabled:text-slate-400"
          />
          <p className="text-xs text-slate-500 mt-1">{selectedVideoMeta.hint}</p>
        </div>
      </div>

      {/* Section 3: Key Takeaways (4 items) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          3. หัวข้อสรุปสำคัญ 4 ข้อ (Key Takeaways)
        </h2>

        <div className="divide-y divide-slate-200">
          {form.takeaways.map((item, idx) => (
            <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
              <p className="text-xs font-mono font-semibold text-teal-700">
                หัวข้อที่ 0{idx + 1}
              </p>
              <input
                type="text"
                value={item.title}
                onChange={(e) => updateTakeaway(idx, 'title', e.target.value)}
                placeholder="ชื่อหัวข้อ"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
              <textarea
                rows={2}
                value={item.description}
                onChange={(e) =>
                  updateTakeaway(idx, 'description', e.target.value)
                }
                placeholder="รายละเอียดสรุป"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Section 4: Thank You State & Line OA */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          4. หน้าขอบคุณและปุ่ม Line OA (Thank You State)
        </h2>

        <div>
          <label
            htmlFor="cms-ty-title"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            หัวข้อหน้าขอบคุณ
          </label>
          <input
            id="cms-ty-title"
            type="text"
            value={form.thankYouTitle}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, thankYouTitle: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label
            htmlFor="cms-ty-msg"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            ข้อความคำแนะนำหลังลงทะเบียน
          </label>
          <textarea
            id="cms-ty-msg"
            rows={2}
            value={form.thankYouMessage}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, thankYouMessage: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="cms-line-text"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              ข้อความบนปุ่ม Line OA
            </label>
            <input
              id="cms-line-text"
              type="text"
              value={form.lineOaButtonText}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  lineOaButtonText: e.target.value,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="cms-line-url"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              ลิงก์เพิ่มเพื่อน Line OA
            </label>
            <input
              id="cms-line-url"
              type="url"
              value={form.lineOaUrl}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, lineOaUrl: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>
      </div>

      {/* Section 5: Footer Contact Info */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          5. ข้อมูลติดต่อท้ายเว็บและเอกสาร PDPA
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="cms-biz-name"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              ชื่อธุรกิจ / โครงการ
            </label>
            <input
              id="cms-biz-name"
              type="text"
              value={form.contactInfo.businessName}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contactInfo: {
                    ...prev.contactInfo,
                    businessName: e.target.value,
                  },
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="cms-operator"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              ชื่อผู้ดูแลรับผิดชอบ
            </label>
            <input
              id="cms-operator"
              type="text"
              value={form.contactInfo.operatorName}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contactInfo: {
                    ...prev.contactInfo,
                    operatorName: e.target.value,
                  },
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="cms-email"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              อีเมลติดต่อ
            </label>
            <input
              id="cms-email"
              type="email"
              value={form.contactInfo.email}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contactInfo: { ...prev.contactInfo, email: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="cms-phone"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              เบอร์โทรศัพท์ติดต่อ
            </label>
            <input
              id="cms-phone"
              type="text"
              value={form.contactInfo.phone}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  contactInfo: { ...prev.contactInfo, phone: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="cms-address"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            ที่อยู่สำนักงาน
          </label>
          <textarea
            id="cms-address"
            rows={2}
            value={form.contactInfo.address}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                contactInfo: { ...prev.contactInfo, address: e.target.value },
              }))
            }
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          คืนค่าเริ่มต้น
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <Save className="w-4 h-4" />
          บันทึกการแก้ไขทั้งหมด
        </button>
      </div>

      <ConfirmModal
        open={confirmResetOpen}
        title="คืนค่าเนื้อหาเริ่มต้น"
        description="ข้อความพาดหัว วิดีโอ และข้อมูลติดต่อทั้งหมดจะกลับไปเป็นค่าเริ่มต้นของระบบ ยืนยันดำเนินการต่อหรือไม่"
        confirmLabel="คืนค่าเริ่มต้น"
        destructive
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          onResetCms();
          setConfirmResetOpen(false);
        }}
      />
    </form>
  );
}
