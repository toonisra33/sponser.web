import { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Lock,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { CMSContent, ContactSlot, Lead, UTMParams } from '../types/funnel';
import { CONTACT_SLOTS } from '../services/dataService';
import { validateThaiPhone } from '../services/trackingService';

interface RegistrationFormProps {
  cms: CMSContent;
  utmParams: UTMParams;
  watchPercent: number;
  onSubmitLead: (
    payload: Omit<Lead, 'id' | 'createdAt' | 'status' | 'notes'>
  ) => Promise<Lead>;
  onOpenPrivacy: () => void;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  lineOrEmail?: string;
  pdpaAccepted?: string;
  submit?: string;
}

export function RegistrationForm({
  cms,
  utmParams,
  watchPercent,
  onSubmitLead,
  onOpenPrivacy,
}: RegistrationFormProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [lineOrEmail, setLineOrEmail] = useState('');
  const [contactSlot, setContactSlot] = useState<ContactSlot>(CONTACT_SLOTS[2]);
  const [pdpaAccepted, setPdpaAccepted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedLead, setSubmittedLead] = useState<Lead | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors: FormErrors = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'กรุณากรอกชื่อ-นามสกุลของคุณ (อย่างน้อย 2 ตัวอักษร)';
    } else if (fullName.trim().length > 120) {
      nextErrors.fullName = 'ชื่อ-นามสกุลต้องไม่เกิน 120 ตัวอักษร';
    }

    const phoneResult = validateThaiPhone(phone);
    if (!phoneResult.valid) {
      nextErrors.phone = phoneResult.error;
    }

    if (!lineOrEmail.trim() || lineOrEmail.trim().length < 2) {
      nextErrors.lineOrEmail = 'กรุณากรอก Line ID หรืออีเมลสำหรับติดต่อ';
    } else if (lineOrEmail.trim().length > 160) {
      nextErrors.lineOrEmail = 'Line ID หรืออีเมลต้องไม่เกิน 160 ตัวอักษร';
    }

    if (!pdpaAccepted) {
      nextErrors.pdpaAccepted =
        'กรุณาติ๊กยืนยันความยินยอมตามนโยบายความเป็นส่วนตัว (PDPA) ก่อนส่งข้อมูล';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const saved = await onSubmitLead({
        fullName: fullName.trim(),
        phone: phoneResult.formatted,
        lineOrEmail: lineOrEmail.trim(),
        contactSlot,
        pdpaAccepted: true,
        utm_source: utmParams.utm_source,
        utm_medium: utmParams.utm_medium,
        utm_campaign: utmParams.utm_campaign,
        watchPercent,
      });
      setSubmittedLead(saved);
    } catch {
      setErrors({
        submit:
          'ไม่สามารถบันทึกข้อมูลลงฐานข้อมูลได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedLead(null);
    setFullName('');
    setPhone('');
    setLineOrEmail('');
    setPdpaAccepted(false);
    setErrors({});
  };

  if (submittedLead) {
    return (
      <section
        id="register"
        aria-label="ยืนยันการลงทะเบียนสำเร็จ"
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm"
      >
        <div className="max-w-xl mx-auto text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-teal-700">
              ลงทะเบียนเรียบร้อยแล้ว
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {cms.thankYouTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {cms.thankYouMessage}
            </p>
          </div>

          {/* Summary lines (unboxed divider list, not nested card) */}
          <div className="border-y border-slate-200 py-4 text-left text-sm space-y-2">
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">ชื่อผู้ลงทะเบียน</span>
              <span className="font-medium text-slate-900 text-right">
                {submittedLead.fullName}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">เบอร์โทรศัพท์</span>
              <span className="font-mono tabular-nums text-slate-900 text-right">
                {submittedLead.phone}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">ช่วงเวลาที่สะดวก</span>
              <span className="font-medium text-slate-900 text-right">
                {submittedLead.contactSlot}
              </span>
            </div>
          </div>

          {/* Primary Green Line OA CTA */}
          <div className="pt-2 space-y-3">
            <a
              href={cms.lineOaUrl || 'https://line.me'}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 bg-[#06C755] hover:bg-[#05b34c] text-white text-base font-semibold rounded-xl shadow-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06C755]"
            >
              <span>{cms.lineOaButtonText}</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors cursor-pointer py-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ลงทะเบียนเพิ่มเติมด้วยข้อมูลอื่น
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="register"
      aria-label="แบบฟอร์มลงทะเบียนรับข้อมูลเพิ่มเติม"
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm"
    >
      <div className="max-w-xl mx-auto">
        <div className="space-y-2 mb-7">
          <p className="text-xs font-medium text-teal-700">
            ขั้นตอนถัดไป · พูดคุยสอบถามรายละเอียดเพิ่มเติม
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            ลงทะเบียนนัดหมายรับเอกสารสรุปและคำแนะนำเบื้องต้น
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            กรอกข้อมูลด้านล่างเพื่อให้ทีมผู้ดูแลติดต่อกลับตามช่วงเวลาที่คุณสะดวก ไม่มีค่าใช้จ่ายในการรับข้อมูลเบื้องต้น
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Full Name */}
          <div>
            <label
              htmlFor="pb-fullname"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              ชื่อ-นามสกุล <span className="text-red-600">*</span>
            </label>
            <input
              id="pb-fullname"
              type="text"
              autoComplete="name"
              placeholder="เช่น สมชาย ใจดี"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
              }}
              aria-invalid={Boolean(errors.fullName)}
              className={`w-full px-4 py-3 text-sm text-slate-900 bg-white border rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-600 ${
                errors.fullName ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs text-red-600">{errors.fullName}</p>
            )}
          </div>

          {/* Phone & Line/Email Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pb-phone"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                เบอร์โทรศัพท์ <span className="text-red-600">*</span>
              </label>
              <input
                id="pb-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="เช่น 081-234-5678"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                aria-invalid={Boolean(errors.phone)}
                className={`w-full px-4 py-3 text-sm font-mono tabular-nums text-slate-900 bg-white border rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-600 ${
                  errors.phone ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {errors.phone && (
                <p className="mt-1.5 text-xs text-red-600 leading-snug">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="pb-line-email"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Line ID หรือ อีเมล <span className="text-red-600">*</span>
              </label>
              <input
                id="pb-line-email"
                type="text"
                placeholder="Line ID หรือ name@email.com"
                value={lineOrEmail}
                onChange={(e) => {
                  setLineOrEmail(e.target.value);
                  if (errors.lineOrEmail)
                    setErrors((prev) => ({ ...prev, lineOrEmail: undefined }));
                }}
                aria-invalid={Boolean(errors.lineOrEmail)}
                className={`w-full px-4 py-3 text-sm text-slate-900 bg-white border rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-600 ${
                  errors.lineOrEmail ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {errors.lineOrEmail && (
                <p className="mt-1.5 text-xs text-red-600">
                  {errors.lineOrEmail}
                </p>
              )}
            </div>
          </div>

          {/* Contact Slot */}
          <div>
            <label
              htmlFor="pb-contact-slot"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              ช่วงเวลาที่สะดวกให้ติดต่อ
            </label>
            <select
              id="pb-contact-slot"
              value={contactSlot}
              onChange={(e) => setContactSlot(e.target.value as ContactSlot)}
              className="w-full px-4 py-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-600"
            >
              {CONTACT_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          {/* PDPA Consent */}
          <div className="pt-1">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={pdpaAccepted}
                onChange={(e) => {
                  setPdpaAccepted(e.target.checked);
                  if (errors.pdpaAccepted)
                    setErrors((prev) => ({ ...prev, pdpaAccepted: undefined }));
                }}
                className="mt-1 w-4 h-4 rounded border-slate-300 accent-teal-600 cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                ข้าพเจ้ายินยอมให้ {cms.contactInfo.businessName} เก็บ รวบรวม และใช้ข้อมูลส่วนบุคคลข้างต้นเพื่อติดต่อกลับและส่งข้อมูลตามที่ร้องขอ ตาม{' '}
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="text-teal-700 hover:text-teal-900 font-medium underline underline-offset-2 cursor-pointer"
                >
                  นโยบายความเป็นส่วนตัว (PDPA)
                </button>
              </span>
            </label>
            {errors.pdpaAccepted && (
              <p className="mt-1.5 text-xs text-red-600">{errors.pdpaAccepted}</p>
            )}
          </div>

          {errors.submit && (
            <div
              role="alert"
              className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 leading-relaxed"
            >
              {errors.submit}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-base font-semibold rounded-xl shadow-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 cursor-pointer"
          >
            <span>
              {submitting
                ? 'กำลังบันทึกข้อมูลลงระบบ...'
                : 'ส่งข้อมูลเพื่อนัดหมายรับรายละเอียด'}
            </span>
            {!submitting && <ArrowRight className="w-4 h-4 shrink-0" />}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 text-center">
            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ข้อมูลของคุณได้รับการปกป้องตามมาตรฐาน PDPA และใช้เพื่อการติดต่อกลับเท่านั้น
          </p>
        </form>
      </div>
    </section>
  );
}
