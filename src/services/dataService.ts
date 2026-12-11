import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CMSContent,
  ContactSlot,
  Lead,
  LeadStatus,
  PixelSettings,
  TrackingEventLog,
} from '../types/funnel';
import { db, handleFirestoreError, OperationType } from '../firebase';

const CACHE_KEYS = {
  CMS: 'pb_funnel_cms_cache_v2',
  PIXELS: 'pb_funnel_pixels_cache_v2',
} as const;

export const LEAD_STATUSES: LeadStatus[] = [
  'ใหม่',
  'ติดต่อแล้ว',
  'สนใจ',
  'นัดหมายแล้ว',
  'ปิดการขาย',
];

export const CONTACT_SLOTS: ContactSlot[] = [
  'เช้า 09:00-12:00',
  'บ่าย 13:00-17:00',
  'เย็น 17:00-20:00',
  'เสาร์-อาทิตย์',
];

export const DEFAULT_CMS_CONTENT: CMSContent = {
  brandName: 'Pathway Blueprint',
  heroEyebrow: 'บทเรียนเชิงกลยุทธ์สำหรับคนทำงานประจำ · ความยาว 12 นาที',
  heroHeadline:
    'แนวทางวางโครงสร้างอาชีพเสริมควบคู่งานประจำอย่างเป็นระบบและยั่งยืน',
  heroSubheadline:
    'ทำความเข้าใจกรอบคิด การบริหารเวลา และองค์ประกอบสำคัญของการสร้างระบบธุรกิจขนาดเล็กที่ดำเนินการควบคู่กับงานหลักได้ โดยไม่ต้องละทิ้งความมั่นคงเดิม',
  videoType: 'demo',
  videoUrl: '',
  videoDurationMinutes: 12,
  takeaways: [
    {
      id: 't1',
      title: 'โครงสร้างเวลาสำหรับคนทำงานประจำ',
      description:
        'วิธีจัดสรรเวลาวันละ 60–90 นาทีหลังเลิกงานให้เกิดความต่อเนื่อง โดยไม่กระทบประสิทธิภาพของงานหลักและเวลาพักผ่อน',
    },
    {
      id: 't2',
      title: 'เกณฑ์การประเมินโมเดลธุรกิจก่อนเริ่มต้น',
      description:
        'แนวทางวิเคราะห์ต้นทุน ความเสี่ยง ความต้องการของตลาด และศักยภาพการขยายตัวด้วยข้อมูลจริงก่อนตัดสินใจลงแรง',
    },
    {
      id: 't3',
      title: 'การออกแบบกระบวนการทำงานที่เป็นระบบ',
      description:
        'การแบ่งขั้นตอนการเรียนรู้ การสื่อสาร และการติดตามผลให้เป็นมาตรฐานที่ทำซ้ำได้และวัดผลความคืบหน้าได้ชัดเจน',
    },
    {
      id: 't4',
      title: 'แผนเริ่มต้น 90 วันแรกแบบเป็นขั้นเป็นตอน',
      description:
        'ลำดับความสำคัญในแต่ละเดือนตั้งแต่การศึกษาพื้นฐาน การลงมือปฏิบัติจริง ไปจนถึงการทบทวนและปรับปรุงแนวทาง',
    },
  ],
  thankYouTitle: 'ได้รับข้อมูลการลงทะเบียนของคุณเรียบร้อยแล้ว',
  thankYouMessage:
    'ขอบคุณที่สละเวลารับชมข้อมูล ทีมผู้ดูแลจะติดต่อกลับตามช่วงเวลาที่คุณระบุไว้ คุณสามารถเพิ่มเพื่อน Line OA ด้านล่างเพื่อรับเอกสารสรุปกรอบแนวคิด (PDF) และยืนยันเวลานัดหมายได้ทันที',
  lineOaButtonText: 'เพิ่มเพื่อน Line OA เพื่อรับเอกสารสรุป',
  lineOaUrl: 'https://line.me/R/ti/p/@pathwayblueprint',
  contactInfo: {
    businessName: 'Pathway Blueprint Advisory',
    operatorName: 'คุณกิตติพงศ์ วัฒนากูล (ผู้ดูแลโครงการ)',
    email: 'contact@pathwayblueprint.co',
    phone: '02-098-4412',
    address:
      'เลขที่ 89 อาคารเอไอเอ แคปปิตอล เซ็นเตอร์ ชั้น 14 ถนนรัชดาภิเษก แขวงดินแดง เขตดินแดง กรุงเทพมหานคร 10400',
  },
};

export const DEFAULT_PIXEL_SETTINGS: PixelSettings = {
  metaPixelEnabled: false,
  metaPixelId: '',
  tiktokPixelEnabled: false,
  tiktokPixelId: '',
  ga4Enabled: false,
  ga4MeasurementId: '',
  customHeadScript: '',
  customBodyScript: '',
};

function safeReadCache<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteCache<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore browser storage quota errors
  }
}

function clampStr(val: string | undefined | null, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function generateSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10).replace(/[^a-zA-Z0-9]/g, '');
  return `${prefix}_${Date.now()}_${rand}`;
}

function sanitizeCMSPayload(content: CMSContent) {
  const takeaways = Array.from({ length: 4 }, (_, idx) => {
    const src = content.takeaways[idx] ?? DEFAULT_CMS_CONTENT.takeaways[idx];
    return {
      id: clampStr(src.id || `t${idx + 1}`, 32) || `t${idx + 1}`,
      title: clampStr(src.title, 160),
      description: clampStr(src.description, 500),
    };
  });

  return {
    brandName: clampStr(content.brandName, 100) || DEFAULT_CMS_CONTENT.brandName,
    heroEyebrow: clampStr(content.heroEyebrow, 160),
    heroHeadline:
      clampStr(content.heroHeadline, 240) || DEFAULT_CMS_CONTENT.heroHeadline,
    heroSubheadline: clampStr(content.heroSubheadline, 600),
    videoType: (['demo', 'youtube', 'vimeo', 'mp4'].includes(content.videoType)
      ? content.videoType
      : 'demo') as CMSContent['videoType'],
    videoUrl: clampStr(content.videoUrl, 500),
    videoDurationMinutes: Math.min(
      180,
      Math.max(1, Math.round(Number(content.videoDurationMinutes) || 12))
    ),
    takeaways,
    thankYouTitle: clampStr(content.thankYouTitle, 200),
    thankYouMessage: clampStr(content.thankYouMessage, 600),
    lineOaButtonText: clampStr(content.lineOaButtonText, 120),
    lineOaUrl: clampStr(content.lineOaUrl, 500),
    contactInfo: {
      businessName: clampStr(content.contactInfo.businessName, 160),
      operatorName: clampStr(content.contactInfo.operatorName, 160),
      email: clampStr(content.contactInfo.email, 160),
      phone: clampStr(content.contactInfo.phone, 40),
      address: clampStr(content.contactInfo.address, 500),
    },
  };
}

function sanitizePixelPayload(settings: PixelSettings) {
  return {
    metaPixelEnabled: Boolean(settings.metaPixelEnabled),
    metaPixelId: clampStr(settings.metaPixelId, 64),
    tiktokPixelEnabled: Boolean(settings.tiktokPixelEnabled),
    tiktokPixelId: clampStr(settings.tiktokPixelId, 64),
    ga4Enabled: Boolean(settings.ga4Enabled),
    ga4MeasurementId: clampStr(settings.ga4MeasurementId, 64),
    customHeadScript: String(settings.customHeadScript ?? '').slice(0, 4000),
    customBodyScript: String(settings.customBodyScript ?? '').slice(0, 4000),
  };
}

/**
 * Unified Firebase Firestore Data Service
 * All writes strictly adhere to firebase-blueprint.json schema & firestore.rules constraints.
 */
export const dataService = {
  // --- Cached initial defaults for instant first paint ---
  getCachedCMSContent(): CMSContent {
    const cached = safeReadCache<Partial<CMSContent> | null>(CACHE_KEYS.CMS, null);
    if (!cached) return DEFAULT_CMS_CONTENT;
    return {
      ...DEFAULT_CMS_CONTENT,
      ...cached,
      contactInfo: {
        ...DEFAULT_CMS_CONTENT.contactInfo,
        ...(cached.contactInfo ?? {}),
      },
      takeaways:
        cached.takeaways && cached.takeaways.length === 4
          ? cached.takeaways
          : DEFAULT_CMS_CONTENT.takeaways,
    };
  },

  getCachedPixelSettings(): PixelSettings {
    const cached = safeReadCache<Partial<PixelSettings> | null>(
      CACHE_KEYS.PIXELS,
      null
    );
    return cached ? { ...DEFAULT_PIXEL_SETTINGS, ...cached } : DEFAULT_PIXEL_SETTINGS;
  },

  // --- Firestore CMS Settings ---
  async fetchCMSContent(): Promise<CMSContent> {
    const path = 'settings/cms';
    try {
      const snap = await getDoc(doc(db, 'settings', 'cms'));
      if (!snap.exists()) {
        return this.getCachedCMSContent();
      }
      const data = snap.data() as Partial<CMSContent>;
      const merged: CMSContent = {
        ...DEFAULT_CMS_CONTENT,
        ...data,
        contactInfo: {
          ...DEFAULT_CMS_CONTENT.contactInfo,
          ...(data.contactInfo ?? {}),
        },
        takeaways:
          Array.isArray(data.takeaways) && data.takeaways.length === 4
            ? data.takeaways
            : DEFAULT_CMS_CONTENT.takeaways,
      };
      safeWriteCache(CACHE_KEYS.CMS, merged);
      return merged;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async saveCMSContent(content: CMSContent): Promise<CMSContent> {
    const path = 'settings/cms';
    const sanitized = sanitizeCMSPayload(content);
    try {
      await setDoc(doc(db, 'settings', 'cms'), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
      safeWriteCache(CACHE_KEYS.CMS, sanitized);
      return sanitized;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async resetCMSContent(): Promise<CMSContent> {
    return this.saveCMSContent(DEFAULT_CMS_CONTENT);
  },

  // --- Firestore Pixel Settings ---
  async fetchPixelSettings(): Promise<PixelSettings> {
    const path = 'settings/pixels';
    try {
      const snap = await getDoc(doc(db, 'settings', 'pixels'));
      if (!snap.exists()) {
        return this.getCachedPixelSettings();
      }
      const data = snap.data() as Partial<PixelSettings>;
      const merged: PixelSettings = {
        ...DEFAULT_PIXEL_SETTINGS,
        ...data,
      };
      safeWriteCache(CACHE_KEYS.PIXELS, merged);
      return merged;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async savePixelSettings(settings: PixelSettings): Promise<PixelSettings> {
    const path = 'settings/pixels';
    const sanitized = sanitizePixelPayload(settings);
    try {
      await setDoc(doc(db, 'settings', 'pixels'), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
      safeWriteCache(CACHE_KEYS.PIXELS, sanitized);
      return sanitized;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  // --- Firestore Leads (Public Create, Admin Live Sync/Update/Delete) ---
  async addLead(
    input: Omit<Lead, 'id' | 'createdAt' | 'status' | 'notes'>
  ): Promise<Lead> {
    const leadId = generateSafeDocId('lead');
    const path = `leads/${leadId}`;
    const safePhone = input.phone.replace(/[^0-9\-]/g, '').slice(0, 20);
    const safeSlot: ContactSlot = CONTACT_SLOTS.includes(input.contactSlot)
      ? input.contactSlot
      : CONTACT_SLOTS[0];
    const safeWatch = Math.min(
      100,
      Math.max(0, Math.round(Number(input.watchPercent) || 0))
    );

    const payload = {
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      fullName: clampStr(input.fullName, 120),
      phone: safePhone,
      lineOrEmail: clampStr(input.lineOrEmail, 160),
      contactSlot: safeSlot,
      pdpaAccepted: true,
      utm_source: clampStr(input.utm_source || 'direct', 100),
      utm_medium: clampStr(input.utm_medium || 'none', 100),
      utm_campaign: clampStr(input.utm_campaign || 'organic', 150),
      watchPercent: safeWatch,
      status: 'ใหม่' as LeadStatus,
      notes: '',
    };

    try {
      await setDoc(doc(db, 'leads', leadId), payload);
      return {
        id: leadId,
        createdAt: new Date().toISOString(),
        fullName: payload.fullName,
        phone: payload.phone,
        lineOrEmail: payload.lineOrEmail,
        contactSlot: payload.contactSlot,
        pdpaAccepted: true,
        utm_source: payload.utm_source,
        utm_medium: payload.utm_medium,
        utm_campaign: payload.utm_campaign,
        watchPercent: payload.watchPercent,
        status: 'ใหม่',
        notes: '',
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  subscribeLeads(
    onData: (leads: Lead[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    const path = 'leads';
    const q = query(
      collection(db, 'leads'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const items: Lead[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            createdAt: toIsoString(d.createdAt),
            fullName: String(d.fullName ?? ''),
            phone: String(d.phone ?? ''),
            lineOrEmail: String(d.lineOrEmail ?? ''),
            contactSlot: (CONTACT_SLOTS.includes(d.contactSlot)
              ? d.contactSlot
              : CONTACT_SLOTS[0]) as ContactSlot,
            pdpaAccepted: Boolean(d.pdpaAccepted),
            utm_source: String(d.utm_source ?? 'direct'),
            utm_medium: String(d.utm_medium ?? 'none'),
            utm_campaign: String(d.utm_campaign ?? 'organic'),
            watchPercent: Number(d.watchPercent ?? 0),
            status: (LEAD_STATUSES.includes(d.status)
              ? d.status
              : 'ใหม่') as LeadStatus,
            notes: String(d.notes ?? ''),
          };
        });
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );
  },

  async updateLead(
    id: string,
    patch: Partial<Pick<Lead, 'status' | 'notes'>>
  ): Promise<void> {
    const path = `leads/${id}`;
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.status !== undefined && LEAD_STATUSES.includes(patch.status)) {
      updatePayload.status = patch.status;
    }
    if (patch.notes !== undefined) {
      updatePayload.notes = clampStr(patch.notes, 1000);
    }

    try {
      await updateDoc(doc(db, 'leads', id), updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteLead(id: string): Promise<void> {
    const path = `leads/${id}`;
    try {
      await deleteDoc(doc(db, 'leads', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  /**
   * Optional explicit one-time seed triggered ONLY by Admin button click (never on mount).
   */
  async seedSampleLeads(): Promise<void> {
    const path = 'leads';
    const samples: Array<Omit<Lead, 'id' | 'createdAt'>> = [
      {
        fullName: 'ธนากร ศรีสุวรรณ',
        phone: '089-412-7781',
        lineOrEmail: 'thanakorn.sr',
        contactSlot: 'เย็น 17:00-20:00',
        pdpaAccepted: true,
        utm_source: 'facebook',
        utm_medium: 'paid_social',
        utm_campaign: 'vsl_career_framework_q4',
        watchPercent: 86,
        status: 'ใหม่',
        notes: 'ดูวิดีโอเกือบจบ สนใจแผนจัดสรรเวลาสำหรับงานประจำ',
      },
      {
        fullName: 'ปิยะนุช วงศ์ประเสริฐ',
        phone: '092-655-3190',
        lineOrEmail: 'piyanuch.w@gmail.com',
        contactSlot: 'บ่าย 13:00-17:00',
        pdpaAccepted: true,
        utm_source: 'tiktok',
        utm_medium: 'short_video',
        utm_campaign: 'vsl_sidebusiness_edu',
        watchPercent: 64,
        status: 'ติดต่อแล้ว',
        notes: 'ส่งเอกสารสรุปเบื้องต้นทางอีเมลแล้ว รอคอนเฟิร์มเวลานัด',
      },
      {
        fullName: 'ศุภชัย รัตนโกศล',
        phone: '081-774-2058',
        lineOrEmail: 'supachai_rk',
        contactSlot: 'เสาร์-อาทิตย์',
        pdpaAccepted: true,
        utm_source: 'facebook',
        utm_medium: 'paid_social',
        utm_campaign: 'vsl_career_framework_q4',
        watchPercent: 100,
        status: 'นัดหมายแล้ว',
        notes: 'นัดคุยรายละเอียดผ่าน Zoom วันเสาร์ เวลา 10:30 น.',
      },
      {
        fullName: 'กัญญารัตน์ มณีโชติ',
        phone: '065-309-8842',
        lineOrEmail: 'kanyarat.mc',
        contactSlot: 'เช้า 09:00-12:00',
        pdpaAccepted: true,
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_campaign: 'search_side_project_th',
        watchPercent: 78,
        status: 'ปิดการขาย',
        notes: 'เข้าร่วมโปรแกรมและเริ่มแผน 90 วันแรกเรียบร้อยแล้ว',
      },
      {
        fullName: 'ณัฐวุฒิ เจริญกิจ',
        phone: '086-901-4437',
        lineOrEmail: 'nattawut.ck@outlook.com',
        contactSlot: 'เย็น 17:00-20:00',
        pdpaAccepted: true,
        utm_source: 'tiktok',
        utm_medium: 'short_video',
        utm_campaign: 'vsl_sidebusiness_edu',
        watchPercent: 42,
        status: 'สนใจ',
        notes: 'ขอเวลากลับไปดูวิดีโอช่วงท้ายเพิ่มเติม ติดตามอีกทีวันพฤหัส',
      },
      {
        fullName: 'วรัญญา พงษ์ไพศาล',
        phone: '095-218-6604',
        lineOrEmail: 'waranya.pp',
        contactSlot: 'เสาร์-อาทิตย์',
        pdpaAccepted: true,
        utm_source: 'line',
        utm_medium: 'oa_broadcast',
        utm_campaign: 'retarget_nov',
        watchPercent: 92,
        status: 'นัดหมายแล้ว',
        notes: 'เคยอ่านบทความมาก่อน นัดพูดคุยโครงสร้างแผนงานวันอาทิตย์บ่าย',
      },
    ];

    try {
      const batch = writeBatch(db);
      samples.forEach((sample, idx) => {
        const id = generateSafeDocId(`lead_sample_${idx + 1}`);
        batch.set(doc(db, 'leads', id), {
          ...sample,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  // --- Firestore Tracking Event Logs ---
  async appendTrackingLog(
    eventName: string,
    platforms: string[],
    payload: Record<string, string | number | boolean>
  ): Promise<TrackingEventLog> {
    const eventId = generateSafeDocId('evt');
    const path = `trackingEvents/${eventId}`;

    const safeEventName =
      eventName.replace(/[^a-zA-Z0-9_%\-]/g, '').slice(0, 64) || 'CustomEvent';
    const safePlatforms = platforms
      .slice(0, 5)
      .map((p) => clampStr(p, 100))
      .filter(Boolean);
    if (safePlatforms.length === 0) {
      safePlatforms.push('Local Recorder');
    }

    const safePayload: Record<string, string | number | boolean> = {};
    Object.entries(payload)
      .slice(0, 10)
      .forEach(([k, v]) => {
        const cleanKey = clampStr(k, 40);
        if (!cleanKey) return;
        safePayload[cleanKey] =
          typeof v === 'string' ? clampStr(v, 160) : v;
      });

    const entry: TrackingEventLog = {
      id: eventId,
      timestamp: new Date().toISOString(),
      eventName: safeEventName,
      platforms: safePlatforms,
      payload: safePayload,
    };

    try {
      await setDoc(doc(db, 'trackingEvents', eventId), {
        timestamp: serverTimestamp(),
        eventName: safeEventName,
        platforms: safePlatforms,
        payload: safePayload,
      });
    } catch (error) {
      // Log via structured handler without crashing public landing page experience
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Already logged to console in structured JSON format
      }
    }

    return entry;
  },

  subscribeTrackingLogs(
    onData: (logs: TrackingEventLog[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    const path = 'trackingEvents';
    const q = query(
      collection(db, 'trackingEvents'),
      orderBy('timestamp', 'desc'),
      limit(60)
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const items: TrackingEventLog[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            timestamp: toIsoString(d.timestamp),
            eventName: String(d.eventName ?? ''),
            platforms: Array.isArray(d.platforms)
              ? d.platforms.map((p) => String(p))
              : [],
            payload:
              d.payload && typeof d.payload === 'object'
                ? (d.payload as Record<string, string | number | boolean>)
                : {},
          };
        });
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );
  },

  async clearTrackingLogs(eventIds: string[]): Promise<void> {
    const path = 'trackingEvents';
    if (eventIds.length === 0) return;
    try {
      const batch = writeBatch(db);
      eventIds.slice(0, 100).forEach((id) => {
        batch.delete(doc(db, 'trackingEvents', id));
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // --- Export CSV (UTF-8 BOM for Thai Excel compatibility) ---
  exportLeadsToCSV(leads: Lead[]): void {
    const headers = [
      'วัน-เวลา',
      'ชื่อ-นามสกุล',
      'เบอร์โทรศัพท์',
      'Line ID / อีเมล',
      'ช่วงเวลาที่สะดวก',
      'UTM Source',
      'UTM Medium',
      'UTM Campaign',
      'เปอร์เซ็นต์ดูวิดีโอ (%)',
      'สถานะ',
      'โน้ต',
    ];

    const escapeCsv = (val: string | number): string => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const formatThaiDateTime = (iso: string): string => {
      try {
        return new Intl.DateTimeFormat('th-TH', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(iso));
      } catch {
        return iso;
      }
    };

    const rows = leads.map((lead) =>
      [
        formatThaiDateTime(lead.createdAt),
        lead.fullName,
        `="${lead.phone}"`,
        lead.lineOrEmail,
        lead.contactSlot,
        lead.utm_source || '-',
        lead.utm_medium || '-',
        lead.utm_campaign || '-',
        lead.watchPercent,
        lead.status,
        lead.notes,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute('download', `pathway-blueprint-leads-${dateStamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
};
