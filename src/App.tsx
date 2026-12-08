import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CMSContent,
  Lead,
  PixelSettings,
  ToastItem,
  TrackingEventLog,
  UTMParams,
} from './types/funnel';
import { dataService } from './services/dataService';
import {
  initTrackingScripts,
  parseUTMParams,
  subscribeTrackingLogs,
  trackEvent,
} from './services/trackingService';
import { LandingPage } from './components/LandingPage';
import { LegalModals, LegalModalType } from './components/LegalModals';
import { ToastContainer } from './components/ToastContainer';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';

type AppView = 'landing' | 'admin';

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [isAdminAuth, setIsAdminAuth] = useState<boolean>(() =>
    dataService.isAdminAuthenticated()
  );

  const [cms, setCms] = useState<CMSContent>(() => dataService.getCMSContent());
  const [leads, setLeads] = useState<Lead[]>(() => dataService.getLeads());
  const [pixelSettings, setPixelSettings] = useState<PixelSettings>(() =>
    dataService.getPixelSettings()
  );
  const [trackingLogs, setTrackingLogs] = useState<TrackingEventLog[]>(() =>
    dataService.getTrackingLogs()
  );

  const [utmParams] = useState<UTMParams>(() => parseUTMParams());
  const [watchPercent, setWatchPercent] = useState<number>(0);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pageViewFiredRef = useRef(false);

  const pushToast = useCallback(
    (type: ToastItem['type'], title: string, message?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Keep page title synced with CMS brand name
  useEffect(() => {
    document.title = `${cms.brandName} — แนวทางวางโครงสร้างอาชีพเสริมอย่างเป็นระบบ`;
  }, [cms.brandName]);

  // Subscribe to real-time tracking logs
  useEffect(() => {
    return subscribeTrackingLogs((nextLogs) => {
      setTrackingLogs(nextLogs);
    });
  }, []);

  // Initialize tracking pixels and fire initial PageView once
  useEffect(() => {
    initTrackingScripts(pixelSettings);
    if (!pageViewFiredRef.current) {
      pageViewFiredRef.current = true;
      trackEvent('PageView', {
        utm_source: utmParams.utm_source,
        utm_medium: utmParams.utm_medium,
        utm_campaign: utmParams.utm_campaign,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTrackEvent = useCallback(
    (eventName: string, payload: Record<string, string | number | boolean>) => {
      trackEvent(eventName, payload);
    },
    []
  );

  const handleSubmitLead = useCallback(
    (payload: Omit<Lead, 'id' | 'createdAt' | 'status' | 'notes'>): Lead => {
      const created = dataService.addLead(payload);
      setLeads(dataService.getLeads());
      trackEvent('Lead', {
        utm_source: created.utm_source,
        utm_medium: created.utm_medium,
        utm_campaign: created.utm_campaign,
        watch_percent: created.watchPercent,
        contact_slot: created.contactSlot,
      });
      pushToast(
        'success',
        'ลงทะเบียนสำเร็จ',
        'บันทึกข้อมูลและส่งสัญญาณ Conversion (Lead) เรียบร้อยแล้ว'
      );
      return created;
    },
    [pushToast]
  );

  const handleUpdateLead = useCallback(
    (id: string, patch: Partial<Pick<Lead, 'status' | 'notes'>>) => {
      const updated = dataService.updateLead(id, patch);
      setLeads(updated);
    },
    []
  );

  const handleDeleteLead = useCallback((id: string) => {
    const updated = dataService.deleteLead(id);
    setLeads(updated);
  }, []);

  const handleSavePixelSettings = useCallback(
    (next: PixelSettings) => {
      const saved = dataService.savePixelSettings(next);
      setPixelSettings(saved);
      initTrackingScripts(saved);
      pushToast(
        'success',
        'บันทึกการตั้งค่า Pixel แล้ว',
        'อัปเดตสคริปต์และสถานะการยิง Event เรียบร้อย'
      );
    },
    [pushToast]
  );

  const handleFireTestEvent = useCallback(
    (eventName: string) => {
      trackEvent(eventName, { source: 'admin_test_trigger' });
      pushToast(
        'info',
        `ทดสอบยิง Event: ${eventName}`,
        'บันทึกในรายการ Event ล่าสุดเรียบร้อย'
      );
    },
    [pushToast]
  );

  const handleClearLogs = useCallback(() => {
    const cleared = dataService.clearTrackingLogs();
    setTrackingLogs(cleared);
    pushToast('info', 'ล้างประวัติการยิง Event แล้ว');
  }, [pushToast]);

  const handleSaveCms = useCallback(
    (next: CMSContent) => {
      const saved = dataService.saveCMSContent(next);
      setCms(saved);
      pushToast(
        'success',
        'บันทึกเนื้อหาหน้าเว็บแล้ว',
        'การเปลี่ยนแปลงแสดงผลบนหน้า Landing Page ทันที'
      );
    },
    [pushToast]
  );

  const handleResetCms = useCallback(() => {
    const reset = dataService.resetCMSContent();
    setCms(reset);
    pushToast('info', 'คืนค่าเนื้อหาเริ่มต้นแล้ว');
  }, [pushToast]);

  const handleAdminLoginSuccess = useCallback(() => {
    dataService.setAdminAuthenticated(true);
    setIsAdminAuth(true);
    pushToast('success', 'เข้าสู่ระบบหลังบ้านสำเร็จ');
  }, [pushToast]);

  const handleAdminLogout = useCallback(() => {
    dataService.setAdminAuthenticated(false);
    setIsAdminAuth(false);
    setView('landing');
    pushToast('info', 'ออกจากระบบหลังบ้านแล้ว');
  }, [pushToast]);

  return (
    <>
      {view === 'landing' ? (
        <LandingPage
          cms={cms}
          utmParams={utmParams}
          watchPercent={watchPercent}
          onWatchPercentChange={setWatchPercent}
          onTrackEvent={handleTrackEvent}
          onSubmitLead={handleSubmitLead}
          onOpenLegalModal={setLegalModal}
          onOpenAdmin={() => setView('admin')}
        />
      ) : !isAdminAuth ? (
        <AdminLogin
          brandName={cms.brandName}
          onLoginSuccess={handleAdminLoginSuccess}
          onBackToLanding={() => setView('landing')}
        />
      ) : (
        <AdminDashboard
          cms={cms}
          leads={leads}
          pixelSettings={pixelSettings}
          trackingLogs={trackingLogs}
          onUpdateLead={handleUpdateLead}
          onDeleteLead={handleDeleteLead}
          onSavePixelSettings={handleSavePixelSettings}
          onFireTestEvent={handleFireTestEvent}
          onClearLogs={handleClearLogs}
          onSaveCms={handleSaveCms}
          onResetCms={handleResetCms}
          onBackToLanding={() => setView('landing')}
          onLogout={handleAdminLogout}
          onNotify={pushToast}
        />
      )}

      <LegalModals
        activeModal={legalModal}
        brandName={cms.brandName}
        contactInfo={cms.contactInfo}
        onClose={() => setLegalModal(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
