import {
  CMSContent,
  ContactSlot,
  Lead,
  LeadStatus,
  PixelSettings,
  TrackingEventLog,
} from '../types/funnel';

/**
 * Storage Keys
 * หากต้องการเชื่อมต่อฐานข้อมูลจริงในอนาคต (เช่น Supabase, Firebase หรือ Google Sheets API)
 * สามารถปรับเปลี่ยนฟังก์ชันภายใน DataService ด้านล่างนี้โดยไม่ต้องแก้โค้ดส่วน UI
 */
const STORAGE_KEYS = {
  LEADS: 'pb_funnel_leads_v1',
  CMS: 'pb_funnel_cms_v1',
  PIXELS: 'pb_funnel_pixels_v1',
  EVENT_LOGS: 'pb_funnel_tracking_logs_v1',
  ADMIN_AUTH: 'pb_funnel_admin_auth_v1',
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

function createDaysAgoIso(daysAgo: number, hours: number, minutes: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function buildSeedLeads(): Lead[] {
  return [
    {
      id: 'lead-seed-01',
      createdAt: createDaysAgoIso(0, 9, 42),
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
      id: 'lead-seed-02',
      createdAt: createDaysAgoIso(0, 11, 15),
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
      id: 'lead-seed-03',
      createdAt: createDaysAgoIso(1, 19, 28),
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
      id: 'lead-seed-04',
      createdAt: createDaysAgoIso(2, 14, 10),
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
      id: 'lead-seed-05',
      createdAt: createDaysAgoIso(4, 20, 5),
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
      id: 'lead-seed-06',
      createdAt: createDaysAgoIso(5, 16, 48),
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
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or storage restriction errors gracefully
  }
}

/**
 * Unified Data Service (Adapter-ready for Supabase / Google Sheets / REST API)
 */
export const dataService = {
  // --- Leads ---
  getLeads(): Lead[] {
    const existing = safeRead<Lead[] | null>(STORAGE_KEYS.LEADS, null);
    if (!existing) {
      const seeded = buildSeedLeads();
      safeWrite(STORAGE_KEYS.LEADS, seeded);
      return seeded;
    }
    return existing;
  },

  addLead(
    input: Omit<Lead, 'id' | 'createdAt' | 'status' | 'notes'>
  ): Lead {
    const leads = this.getLeads();
    const newLead: Lead = {
      ...input,
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      status: 'ใหม่',
      notes: '',
    };
    const updated = [newLead, ...leads];
    safeWrite(STORAGE_KEYS.LEADS, updated);
    return newLead;
  },

  updateLead(
    id: string,
    patch: Partial<Pick<Lead, 'status' | 'notes'>>
  ): Lead[] {
    const leads = this.getLeads();
    const updated = leads.map((lead) =>
      lead.id === id ? { ...lead, ...patch } : lead
    );
    safeWrite(STORAGE_KEYS.LEADS, updated);
    return updated;
  },

  deleteLead(id: string): Lead[] {
    const leads = this.getLeads();
    const updated = leads.filter((lead) => lead.id !== id);
    safeWrite(STORAGE_KEYS.LEADS, updated);
    return updated;
  },

  // --- CMS Content ---
  getCMSContent(): CMSContent {
    const stored = safeRead<Partial<CMSContent> | null>(STORAGE_KEYS.CMS, null);
    if (!stored) {
      safeWrite(STORAGE_KEYS.CMS, DEFAULT_CMS_CONTENT);
      return DEFAULT_CMS_CONTENT;
    }
    return {
      ...DEFAULT_CMS_CONTENT,
      ...stored,
      contactInfo: {
        ...DEFAULT_CMS_CONTENT.contactInfo,
        ...(stored.contactInfo ?? {}),
      },
      takeaways:
        stored.takeaways && stored.takeaways.length === 4
          ? stored.takeaways
          : DEFAULT_CMS_CONTENT.takeaways,
    };
  },

  saveCMSContent(content: CMSContent): CMSContent {
    safeWrite(STORAGE_KEYS.CMS, content);
    return content;
  },

  resetCMSContent(): CMSContent {
    safeWrite(STORAGE_KEYS.CMS, DEFAULT_CMS_CONTENT);
    return DEFAULT_CMS_CONTENT;
  },

  // --- Pixel Settings ---
  getPixelSettings(): PixelSettings {
    const stored = safeRead<Partial<PixelSettings> | null>(
      STORAGE_KEYS.PIXELS,
      null
    );
    if (!stored) {
      safeWrite(STORAGE_KEYS.PIXELS, DEFAULT_PIXEL_SETTINGS);
      return DEFAULT_PIXEL_SETTINGS;
    }
    return { ...DEFAULT_PIXEL_SETTINGS, ...stored };
  },

  savePixelSettings(settings: PixelSettings): PixelSettings {
    safeWrite(STORAGE_KEYS.PIXELS, settings);
    return settings;
  },

  // --- Tracking Logs ---
  getTrackingLogs(): TrackingEventLog[] {
    return safeRead<TrackingEventLog[]>(STORAGE_KEYS.EVENT_LOGS, []);
  },

  appendTrackingLog(entry: TrackingEventLog): TrackingEventLog[] {
    const current = this.getTrackingLogs();
    const updated = [entry, ...current].slice(0, 60);
    safeWrite(STORAGE_KEYS.EVENT_LOGS, updated);
    return updated;
  },

  clearTrackingLogs(): TrackingEventLog[] {
    safeWrite(STORAGE_KEYS.EVENT_LOGS, []);
    return [];
  },

  // --- Admin Auth Session ---
  isAdminAuthenticated(): boolean {
    return safeRead<boolean>(STORAGE_KEYS.ADMIN_AUTH, false);
  },

  setAdminAuthenticated(isAuth: boolean): void {
    safeWrite(STORAGE_KEYS.ADMIN_AUTH, isAuth);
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
