import { Shield, ChevronDown } from 'lucide-react';
import { CMSContent, Lead, UTMParams } from '../types/funnel';
import { VideoPlayerSection } from './VideoPlayerSection';
import { RegistrationForm } from './RegistrationForm';
import { LegalModalType } from './LegalModals';

interface LandingPageProps {
  cms: CMSContent;
  utmParams: UTMParams;
  watchPercent: number;
  onWatchPercentChange: (percent: number) => void;
  onTrackEvent: (
    eventName: string,
    payload: Record<string, string | number | boolean>
  ) => void;
  onSubmitLead: (
    payload: Omit<Lead, 'id' | 'createdAt' | 'status' | 'notes'>
  ) => Promise<Lead>;
  onOpenLegalModal: (type: LegalModalType) => void;
  onOpenAdmin: () => void;
}

export function LandingPage({
  cms,
  utmParams,
  watchPercent,
  onWatchPercentChange,
  onTrackEvent,
  onSubmitLead,
  onOpenLegalModal,
  onOpenAdmin,
}: LandingPageProps) {
  const scrollToForm = () => {
    const el = document.getElementById('register');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Minimalist Funnel Header — Brand on left, tiny subtle Admin button on top right */}
      <header className="w-full bg-white/95 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-slate-900 whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-slate-900 text-teal-400 flex items-center justify-center font-bold text-sm font-[var(--font-display)]">
              P
            </span>
            <span className="text-base sm:text-lg font-bold tracking-tight font-[var(--font-display)]">
              {cms.brandName}
            </span>
          </a>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shield className="w-3.5 h-3.5" />
            Admin
          </button>
        </div>
      </header>

      {/* Main Single-Column Focused Funnel Flow */}
      <main id="top" className="flex-1 w-full">
        {/* Hero + Video Focal Frame */}
        <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 text-white pt-10 pb-14 sm:pt-14 sm:pb-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            {/* Hero Copy */}
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-8 sm:mb-10">
              <p className="text-xs sm:text-sm font-medium text-teal-300 tracking-wide">
                {cms.heroEyebrow}
              </p>
              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.28]">
                {cms.heroHeadline}
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
                {cms.heroSubheadline}
              </p>
            </div>

            {/* 16:9 VSL Player + Watch Progress */}
            <VideoPlayerSection
              videoType={cms.videoType}
              videoUrl={cms.videoUrl}
              durationMinutes={cms.videoDurationMinutes}
              watchPercent={watchPercent}
              onWatchPercentChange={onWatchPercentChange}
              onTrackEvent={onTrackEvent}
            />

            {/* Single Focused Scroll-to-Form CTA */}
            <div className="mt-7 text-center">
              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-teal-600 hover:bg-teal-500 text-white text-sm sm:text-base font-semibold rounded-xl shadow-md transition-colors duration-150 cursor-pointer whitespace-nowrap"
              >
                <span>ลงทะเบียนรับเอกสารสรุปและนัดหมายพูดคุย</span>
                <ChevronDown className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>

        {/* Key Takeaways Section (4 Structured Educational Cards) */}
        <section
          aria-labelledby="takeaways-heading"
          className="max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-18"
        >
          <div className="max-w-2xl mb-8 sm:mb-10">
            <p className="text-xs font-medium text-teal-700 mb-2">
              สาระสำคัญจากวิดีโอบรรยาย
            </p>
            <h2
              id="takeaways-heading"
              className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug"
            >
              4 ประเด็นหลักที่คุณจะได้เรียนรู้จากบทเรียนนี้
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {cms.takeaways.map((item, idx) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 transition-colors hover:border-slate-300"
              >
                <p className="text-xs font-mono font-semibold text-teal-700 tabular-nums mb-2">
                  0{idx + 1}.
                </p>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Registration Form Section */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20">
          <RegistrationForm
            cms={cms}
            utmParams={utmParams}
            watchPercent={watchPercent}
            onSubmitLead={onSubmitLead}
            onOpenPrivacy={() => onOpenLegalModal('privacy')}
          />
        </div>
      </main>

      {/* Ad-Compliant 5-Part Legal Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          {/* Top Row: Brand & Legal Modal Links (Parts 1 & 2) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="font-bold text-white text-base font-[var(--font-display)]">
              {cms.brandName}
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
              <button
                type="button"
                onClick={() => onOpenLegalModal('privacy')}
                className="text-slate-300 hover:text-teal-300 underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
              >
                นโยบายความเป็นส่วนตัว (Privacy Policy / PDPA)
              </button>
              <button
                type="button"
                onClick={() => onOpenLegalModal('terms')}
                className="text-slate-300 hover:text-teal-300 underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
              >
                ข้อกำหนดและเงื่อนไขการใช้งาน (Terms of Service)
              </button>
            </div>
          </div>

          {/* Part 3 & Part 4: Earnings Disclaimer & Platform Disclaimer */}
          <div className="space-y-4 text-xs text-slate-400 leading-relaxed">
            <p>
              <strong className="text-slate-200 font-semibold">
                คำชี้แจงเรื่องผลลัพธ์และรายได้ (Earnings Disclaimer):
              </strong>{' '}
              เนื้อหา วิดีโอบรรยาย และเอกสารประกอบทั้งหมดบนเว็บไซต์นี้จัดทำขึ้นเพื่อวัตถุประสงค์ทางการศึกษาและการให้ข้อมูลเชิงโครงสร้างเท่านั้น ไม่ถือเป็นการรับประกันรายได้หรือผลตอบแทนทางการเงินในรูปแบบใดๆ ผลลัพธ์ที่เกิดขึ้นจริงแตกต่างกันไปในแต่ละบุคคล ขึ้นอยู่กับความรู้พื้นฐาน ทักษะ ความสม่ำเสมอ เวลาในการลงมือปฏิบัติ และปัจจัยทางตลาดในแต่ละช่วงเวลา
            </p>
            <p>
              <strong className="text-slate-200 font-semibold">
                คำชี้แจงเรื่องแพลตฟอร์มภายนอก (Platform Disclaimer):
              </strong>{' '}
              เว็บไซต์นี้ไม่ได้เป็นส่วนหนึ่ง ไม่มีความเกี่ยวข้อง และไม่ได้รับการสนับสนุนหรือรับรองจาก Meta Platforms, Inc. (Facebook / Instagram), TikTok หรือ Google LLC แต่อย่างใด เครื่องหมายการค้าทั้งหมดเป็นกรรมสิทธิ์ของเจ้าของแพลตฟอร์มนั้นๆ
            </p>
          </div>

          {/* Part 5: Real Contact Information */}
          <div className="pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-400">
            <div className="space-y-1">
              <p className="text-slate-200 font-semibold">
                ข้อมูลผู้ดูแลและช่องทางติดต่อ
              </p>
              <p>{cms.contactInfo.businessName}</p>
              <p>{cms.contactInfo.operatorName}</p>
              <p className="leading-relaxed">{cms.contactInfo.address}</p>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="text-slate-200 font-semibold">ติดต่อสอบถาม</p>
              <p>อีเมล: {cms.contactInfo.email}</p>
              <p className="font-mono tabular-nums">
                โทรศัพท์: {cms.contactInfo.phone}
              </p>
              <p className="pt-2 text-slate-500">
                © {new Date().getFullYear()} {cms.brandName}. สงวนลิขสิทธิ์.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
