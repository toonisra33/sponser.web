import { useEffect } from 'react';
import { X, ShieldCheck, FileText } from 'lucide-react';
import { ContactInfo } from '../types/funnel';

export type LegalModalType = 'privacy' | 'terms' | null;

interface LegalModalsProps {
  activeModal: LegalModalType;
  brandName: string;
  contactInfo: ContactInfo;
  onClose: () => void;
}

export function LegalModals({
  activeModal,
  brandName,
  contactInfo,
  onClose,
}: LegalModalsProps) {
  useEffect(() => {
    if (!activeModal) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeModal, onClose]);

  if (!activeModal) return null;

  const isPrivacy = activeModal === 'privacy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[86vh] flex flex-col bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5 min-w-0">
            {isPrivacy ? (
              <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0" />
            ) : (
              <FileText className="w-5 h-5 text-slate-700 shrink-0" />
            )}
            <h2
              id="legal-modal-title"
              className="text-base sm:text-lg font-semibold text-slate-900 truncate"
            >
              {isPrivacy
                ? 'นโยบายความเป็นส่วนตัว (Privacy Policy / PDPA)'
                : 'ข้อกำหนดและเงื่อนไขการใช้งาน (Terms of Service)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-sm text-slate-700 leading-relaxed">
          {isPrivacy ? (
            <>
              <p className="text-xs text-slate-500">
                ปรับปรุงล่าสุด: พ.ศ. 2569 · ภายใต้พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
              </p>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  1. ข้อมูลส่วนบุคคลที่เก็บรวบรวม
                </h3>
                <p>
                  {brandName} ({contactInfo.businessName}) เก็บรวบรวมข้อมูลส่วนบุคคลเท่าที่จำเป็นตามที่คุณให้ไว้ผ่านแบบฟอร์มลงทะเบียนบนเว็บไซต์นี้ ได้แก่ ชื่อ-นามสกุล, เบอร์โทรศัพท์, Line ID หรืออีเมล, ช่วงเวลาที่สะดวกให้ติดต่อ รวมถึงข้อมูลเชิงเทคนิคพื้นฐาน เช่น พารามิเตอร์แหล่งที่มาของโฆษณา (UTM Parameters) และความคืบหน้าการรับชมวิดีโอบรรยาย
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  2. วัตถุประสงค์ในการประมวลผลข้อมูล
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>ใช้เพื่อติดต่อกลับ ให้ข้อมูลเพิ่มเติม และจัดตารางนัดหมายตามช่วงเวลาที่คุณระบุ</li>
                  <li>จัดส่งเอกสารสรุปแนวคิดและข้อมูลประกอบการตัดสินใจผ่านช่องทางที่แจ้งไว้</li>
                  <li>ปรับปรุงคุณภาพเนื้อหาเชิงการศึกษาและประเมินประสิทธิภาพการสื่อสารของเว็บไซต์</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  3. การเก็บรักษาและการเปิดเผยข้อมูล
                </h3>
                <p>
                  เราให้ความสำคัญกับความปลอดภัยของข้อมูลส่วนบุคคล ไม่จำหน่าย แลกเปลี่ยน หรือเปิดเผยข้อมูลของคุณแก่บุคคลภายนอกเพื่อวัตถุประสงค์ทางการตลาดอื่นโดยไม่ได้รับความยินยอม ยกเว้นกรณีที่จำเป็นต้องปฏิบัติตามกฎหมายหรือคำสั่งหน่วยงานราชการ ข้อมูลจะถูกเก็บรักษาเท่าที่จำเป็นตามวัตถุประสงค์ข้างต้นหรือจนกว่าคุณจะแจ้งขอถอนความยินยอม
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  4. คุกกี้และเครื่องมือวัดผล (Cookies &amp; Pixels)
                </h3>
                <p>
                  เว็บไซต์นี้อาจใช้งานคุกกี้หรือเครื่องมือวัดผลเชิงสถิติ (เช่น Meta Pixel, TikTok Pixel หรือ Google Analytics) เพื่อทำความเข้าใจพฤติกรรมการเข้าชมโดยรวมและพัฒนาประสบการณ์การใช้งาน คุณสามารถตั้งค่าปิดกั้นคุกกี้ผ่านเบราว์เซอร์ได้ตลอดเวลา
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  5. สิทธิของเจ้าของข้อมูลส่วนบุคคลและช่องทางติดต่อ
                </h3>
                <p>
                  คุณมีสิทธิขอเข้าถึง ขอรับสำเนา ขอแก้ไขให้ถูกต้อง ขอระงับการใช้ หรือขอให้ลบทำลายข้อมูลส่วนบุคคลของคุณ รวมถึงสิทธิในการถอนความยินยอมได้ทุกเมื่อ โดยติดต่อผู้ควบคุมข้อมูลส่วนบุคคลได้ที่:
                </p>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-1">
                  <p className="font-semibold text-slate-900">
                    {contactInfo.businessName} — {contactInfo.operatorName}
                  </p>
                  <p>อีเมล: {contactInfo.email}</p>
                  <p>โทรศัพท์: {contactInfo.phone}</p>
                  <p>ที่อยู่: {contactInfo.address}</p>
                </div>
              </section>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-500">
                ปรับปรุงล่าสุด: พ.ศ. 2569 · ข้อกำหนดการใช้งานเว็บไซต์ {brandName}
              </p>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  1. ขอบเขตของเนื้อหาเชิงการศึกษา
                </h3>
                <p>
                  วิดีโอบรรยาย บทความสรุป และข้อมูลทั้งหมดบนเว็บไซต์ {brandName} จัดทำขึ้นเพื่อวัตถุประสงค์ทางการศึกษา การแลกเปลี่ยนกรอบคิดทางธุรกิจ และการวางแผนบริหารเวลาเท่านั้น ไม่ถือเป็นคำแนะนำทางการเงิน การลงทุน กฎหมาย หรือคำรับรองผลตอบแทนในรูปแบบใดๆ
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  2. ข้อจำกัดความรับผิดชอบด้านผลลัพธ์ (Earnings Disclaimer)
                </h3>
                <p>
                  ผลลัพธ์ในการสร้างหรือพัฒนาอาชีพเสริมขึ้นอยู่กับปัจจัยเฉพาะบุคคล ได้แก่ ความรู้พื้นฐาน ทักษะ ความทุ่มเท เวลาที่จัดสรร สภาวะตลาด และการลงมือปฏิบัติจริงของแต่ละบุคคล {contactInfo.businessName} ไม่มีการรับประกันรายได้หรือผลลัพธ์เฉพาะเจาะจงใดๆ ทั้งสิ้น
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  3. ทรัพย์สินทางปัญญา
                </h3>
                <p>
                  เนื้อหาวิดีโอ ข้อความ โครงสร้างบทเรียน และสื่อประกอบบนเว็บไซต์นี้เป็นลิขสิทธิ์ของ {contactInfo.businessName} ห้ามคัดลอก ดัดแปลง หรือนำไปเผยแพร่เชิงพาณิชย์โดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  4. ความถูกต้องของข้อมูลผู้ลงทะเบียน
                </h3>
                <p>
                  ผู้ใช้งานที่กรอกข้อมูลลงทะเบียนรับรองว่าข้อมูลติดต่อที่ให้ไว้เป็นข้อมูลจริงและเป็นของตนเอง เพื่อความสะดวกในการประสานงานและคุ้มครองสิทธิของเจ้าของข้อมูล
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-semibold text-slate-900">
                  5. ช่องทางการติดต่อสอบถาม
                </h3>
                <p>
                  หากมีข้อสงสัยเกี่ยวกับข้อกำหนดและเงื่อนไขการใช้งาน สามารถติดต่อได้ที่ {contactInfo.email} หรือหมายเลขโทรศัพท์ {contactInfo.phone}
                </p>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            รับทราบและปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
