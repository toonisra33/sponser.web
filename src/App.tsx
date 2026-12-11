import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  CMSContent,
  Lead,
  PixelSettings,
  ToastItem,
  TrackingEventLog,
  UTMParams,
} from './types/funnel';
import { auth, checkIsAdminUser } from './firebase';
import { dataService } from './services/dataService';
import {
  initTrackingScripts,
  parseUTMParams,
  trackEvent,
} from './services/trackingService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { LegalModals, LegalModalType } from './components/LegalModals';
import { ToastContainer } from './components/ToastContainer';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';

type AppView = 'landing' | 'admin';

function FunnelAppContent() {
  const [view, setView] = useState<AppView>('landing');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [cms, setCms] = useState<CMSContent>(() =>
    dataService.getCachedCMSContent()
  );
  const [pixelSettings, setPixelSettings] = useState<PixelSettings>(() =>
    dataService.getCachedPixelSettings()
  );
  const [leads, setLeads] = useState<Lead[]>([]);
  const [trackingLogs, setTrackingLogs] = useState<TrackingEventLog[]>([]);
  const [seeding, setSeeding] = useState(false);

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

  // Auth Readiness Gate (Firebase Auth onAuthStateChanged)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const verifiedAdmin = await checkIsAdminUser(nextUser);
        setIsAdmin(verifiedAdmin);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public CMS & Pixel settings from Firestore on initial boot
  useEffect(() => {
    let active = true;
    async function loadPublicSettings() {
      try {
        const [remoteCms, remotePixels] = await Promise.all([
          dataService.fetchCMSContent(),
          dataService.fetchPixelSettings(),
        ]);
        if (!active) return;
        setCms(remoteCms);
        setPixelSettings(remotePixels);
        initTrackingScripts(remotePixels);

        if (!pageViewFiredRef.current) {
          pageViewFiredRef.current = true;
          void trackEvent(
            'PageView',
            {
              utm_source: utmParams.utm_source,
              utm_medium: utmParams.utm_medium,
              utm_campaign: utmParams.utm_campaign,
            },
            remotePixels
          );
        }
      } catch {
        // Keep cached defaults and still fire PageView once
        if (!active) return;
        initTrackingScripts(pixelSettings);
        if (!pageViewFiredRef.current) {
          pageViewFiredRef.current = true;
          void trackEvent('PageView', {
            utm_source: utmParams.utm_source,
            utm_medium: utmParams.utm_medium,
            utm_campaign: utmParams.utm_campaign,
          });
        }
      }
    }
    void loadPublicSettings();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Attach real-time Firestore listeners ONLY when auth is ready and user is a verified Admin
  const adminUid = user?.uid ?? '';
  useEffect(() => {
    if (!authReady || !adminUid || !isAdmin) {
      setLeads([]);
      setTrackingLogs([]);
      return;
    }

    const unsubLeads = dataService.subscribeLeads(
      (items) => setLeads(items),
      () =>
        pushToast(
          'error',
          'โหลดรายชื่อไม่สำเร็จ',
          'กรุณาตรวจสอบสิทธิ์ผู้ดูแลระบบหรือการเชื่อมต่ออินเทอร์เน็ต'
        )
    );

    const unsubLogs = dataService.subscribeTrackingLogs(
      (items) => setTrackingLogs(items),
      () =>
        pushToast(
          'error',
          'โหลดบันทึก Event ไม่สำเร็จ',
          'กรุณาลองรีโหลดหน้าเว็บอีกครั้ง'
        )
    );

    return () => {
      unsubLeads();
      unsubLogs();
    };
  }, [authReady, adminUid, isAdmin, pushToast]);

  const handleTrackEvent = useCallback(
    (eventName: string, payload: Record<string, string | number | boolean>) => {
      void trackEvent(eventName, payload, pixelSettings);
    },
    [pixelSettings]
  );

  const handleSubmitLead = useCallback(
    async (
      payload: Omit<Lead, 'id' | 'createdAt' | 'status' | 'notes'>
    ): Promise<Lead> => {
      const created = await dataService.addLead(payload);
      void trackEvent(
        'Lead',
        {
          utm_source: created.utm_source,
          utm_medium: created.utm_medium,
          utm_campaign: created.utm_campaign,
          watch_percent: created.watchPercent,
          contact_slot: created.contactSlot,
        },
        pixelSettings
      );
      pushToast(
        'success',
        'ลงทะเบียนสำเร็จ',
        'บันทึกข้อมูลลง Firebase Firestore และส่งสัญญาณ Lead เรียบร้อยแล้ว'
      );
      return created;
    },
    [pixelSettings, pushToast]
  );

  const handleUpdateLead = useCallback(
    (id: string, patch: Partial<Pick<Lead, 'status' | 'notes'>>) => {
      void dataService.updateLead(id, patch).catch(() => {
        pushToast(
          'error',
          'บันทึกการแก้ไขไม่สำเร็จ',
          'ไม่สามารถอัปเดตข้อมูลบน Firestore ได้ กรุณาลองใหม่'
        );
      });
    },
    [pushToast]
  );

  const handleDeleteLead = useCallback(
    (id: string) => {
      void dataService.deleteLead(id).catch(() => {
        pushToast(
          'error',
          'ลบรายชื่อไม่สำเร็จ',
          'ไม่สามารถลบข้อมูลบน Firestore ได้ กรุณาลองใหม่'
        );
      });
    },
    [pushToast]
  );

  const handleSeedSampleLeads = useCallback(async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      await dataService.seedSampleLeads();
      pushToast(
        'success',
        'เพิ่มข้อมูลตัวอย่างแล้ว',
        'บันทึกข้อมูลตัวอย่าง 6 รายการลง Firestore เรียบร้อย'
      );
    } catch {
      pushToast(
        'error',
        'เพิ่มข้อมูลตัวอย่างไม่สำเร็จ',
        'กรุณาตรวจสอบสิทธิ์ผู้ดูแลหรือการเชื่อมต่ออินเทอร์เน็ต'
      );
    } finally {
      setSeeding(false);
    }
  }, [seeding, pushToast]);

  const handleSavePixelSettings = useCallback(
    async (next: PixelSettings) => {
      try {
        const saved = await dataService.savePixelSettings(next);
        setPixelSettings(saved);
        initTrackingScripts(saved);
        pushToast(
          'success',
          'บันทึกการตั้งค่า Pixel ลง Firestore แล้ว',
          'อัปเดตสคริปต์และสถานะการยิง Event ให้ผู้เข้าชมทุกคนเรียบร้อย'
        );
      } catch {
        pushToast(
          'error',
          'บันทึกการตั้งค่าไม่สำเร็จ',
          'กรุณาตรวจสอบข้อมูลและลองใหม่อีกครั้ง'
        );
      }
    },
    [pushToast]
  );

  const handleFireTestEvent = useCallback(
    (eventName: string) => {
      void trackEvent(
        eventName,
        { source: 'admin_test_trigger' },
        pixelSettings
      );
      pushToast(
        'info',
        `ทดสอบยิง Event: ${eventName}`,
        'บันทึกลง Firebase Firestore และรายการ Event ล่าสุดเรียบร้อย'
      );
    },
    [pixelSettings, pushToast]
  );

  const handleClearLogs = useCallback(async () => {
    try {
      await dataService.clearTrackingLogs(trackingLogs.map((l) => l.id));
      pushToast('info', 'ล้างประวัติการยิง Event บน Firestore แล้ว');
    } catch {
      pushToast('error', 'ล้างประวัติไม่สำเร็จ');
    }
  }, [trackingLogs, pushToast]);

  const handleSaveCms = useCallback(
    async (next: CMSContent) => {
      try {
        const saved = await dataService.saveCMSContent(next);
        setCms(saved);
        pushToast(
          'success',
          'บันทึกเนื้อหาหน้าเว็บลง Firestore แล้ว',
          'ผู้เข้าชมทุกคนจะเห็นเนื้อหาใหม่ทันที'
        );
      } catch {
        pushToast(
          'error',
          'บันทึกเนื้อหาไม่สำเร็จ',
          'กรุณาตรวจสอบความยาวข้อความและลองใหม่อีกครั้ง'
        );
      }
    },
    [pushToast]
  );

  const handleResetCms = useCallback(async () => {
    try {
      const reset = await dataService.resetCMSContent();
      setCms(reset);
      pushToast('info', 'คืนค่าเนื้อหาเริ่มต้นบน Firestore แล้ว');
    } catch {
      pushToast('error', 'คืนค่าเนื้อหาเริ่มต้นไม่สำเร็จ');
    }
  }, [pushToast]);

  const handleAdminLogout = useCallback(async () => {
    await signOut(auth);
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
      ) : !authReady || !user || !isAdmin ? (
        <AdminLogin
          brandName={cms.brandName}
          authReady={authReady}
          user={user}
          isAdmin={isAdmin}
          onBackToLanding={() => setView('landing')}
        />
      ) : (
        <AdminDashboard
          cms={cms}
          leads={leads}
          pixelSettings={pixelSettings}
          trackingLogs={trackingLogs}
          adminEmail={user.email ?? ''}
          seeding={seeding}
          onUpdateLead={handleUpdateLead}
          onDeleteLead={handleDeleteLead}
          onSeedSampleLeads={handleSeedSampleLeads}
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

export default function App() {
  return (
    <ErrorBoundary>
      <FunnelAppContent />
    </ErrorBoundary>
  );
}
