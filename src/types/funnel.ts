export type LeadStatus =
  | 'ใหม่'
  | 'ติดต่อแล้ว'
  | 'สนใจ'
  | 'นัดหมายแล้ว'
  | 'ปิดการขาย';

export type ContactSlot =
  | 'เช้า 09:00-12:00'
  | 'บ่าย 13:00-17:00'
  | 'เย็น 17:00-20:00'
  | 'เสาร์-อาทิตย์';

export type VideoType = 'demo' | 'youtube' | 'vimeo' | 'mp4';

export interface UTMParams {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
}

export interface Lead {
  id: string;
  createdAt: string; // ISO string
  fullName: string;
  phone: string;
  lineOrEmail: string;
  contactSlot: ContactSlot;
  pdpaAccepted: boolean;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  watchPercent: number;
  status: LeadStatus;
  notes: string;
}

export interface KeyTakeawayItem {
  id: string;
  title: string;
  description: string;
}

export interface ContactInfo {
  businessName: string;
  operatorName: string;
  email: string;
  phone: string;
  address: string;
}

export interface CMSContent {
  brandName: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  videoType: VideoType;
  videoUrl: string;
  videoDurationMinutes: number;
  takeaways: KeyTakeawayItem[];
  thankYouTitle: string;
  thankYouMessage: string;
  lineOaButtonText: string;
  lineOaUrl: string;
  contactInfo: ContactInfo;
}

export interface PixelSettings {
  metaPixelEnabled: boolean;
  metaPixelId: string;
  tiktokPixelEnabled: boolean;
  tiktokPixelId: string;
  ga4Enabled: boolean;
  ga4MeasurementId: string;
  customHeadScript: string;
  customBodyScript: string;
}

export interface TrackingEventLog {
  id: string;
  timestamp: string;
  eventName: string;
  platforms: string[];
  payload: Record<string, string | number | boolean>;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}
