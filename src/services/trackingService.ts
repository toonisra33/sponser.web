import { PixelSettings, TrackingEventLog, UTMParams } from '../types/funnel';
import { dataService } from './dataService';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
    ttq?: {
      track: (event: string, data?: Record<string, unknown>) => void;
      page: () => void;
      load?: (id: string) => void;
    };
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const STANDARD_META_EVENTS = new Set(['PageView', 'ViewContent', 'Lead']);
const STANDARD_TIKTOK_EVENTS = new Set([
  'PageView',
  'ViewContent',
  'SubmitForm',
  'Lead',
]);

export function parseUTMParams(): UTMParams {
  try {
    const params = new URLSearchParams(window.location.search);
    return {
      utm_source: params.get('utm_source')?.trim() || 'direct',
      utm_medium: params.get('utm_medium')?.trim() || 'none',
      utm_campaign: params.get('utm_campaign')?.trim() || 'organic',
    };
  } catch {
    return {
      utm_source: 'direct',
      utm_medium: 'none',
      utm_campaign: 'organic',
    };
  }
}

function injectCustomSnippet(
  container: HTMLElement,
  attrKey: string,
  htmlSnippet: string
): void {
  const existing = container.querySelectorAll(`[data-pb-custom="${attrKey}"]`);
  existing.forEach((node) => node.remove());

  const trimmed = htmlSnippet.trim();
  if (!trimmed) return;

  const template = document.createElement('template');
  template.innerHTML = trimmed;

  Array.from(template.content.childNodes).forEach((node) => {
    if (node.nodeName === 'SCRIPT') {
      const oldScript = node as HTMLScriptElement;
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      newScript.textContent = oldScript.textContent;
      newScript.setAttribute('data-pb-custom', attrKey);
      container.appendChild(newScript);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node.cloneNode(true) as HTMLElement;
      el.setAttribute('data-pb-custom', attrKey);
      container.appendChild(el);
    }
  });
}

export function initTrackingScripts(settings: PixelSettings): void {
  if (typeof window === 'undefined') return;

  // Meta Pixel loader
  if (settings.metaPixelEnabled && settings.metaPixelId.trim()) {
    const pixelId = settings.metaPixelId.trim();
    if (!document.getElementById('pb-meta-pixel')) {
      const script = document.createElement('script');
      script.id = 'pb-meta-pixel';
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      if (!window.fbq) {
        const fbqStub: ((...args: unknown[]) => void) & {
          queue?: unknown[];
          loaded?: boolean;
          version?: string;
        } = function (...args: unknown[]) {
          fbqStub.queue = fbqStub.queue || [];
          fbqStub.queue.push(args);
        };
        fbqStub.loaded = true;
        fbqStub.version = '2.0';
        fbqStub.queue = [];
        window.fbq = fbqStub;
        window._fbq = fbqStub;
      }
      document.head.appendChild(script);
    }
    try {
      window.fbq?.('init', pixelId);
    } catch {
      // Safe fallback
    }
  }

  // GA4 / Google Tag loader
  if (settings.ga4Enabled && settings.ga4MeasurementId.trim()) {
    const gaId = settings.ga4MeasurementId.trim();
    if (!document.getElementById('pb-ga4-tag')) {
      const script = document.createElement('script');
      script.id = 'pb-ga4-tag';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);

      window.dataLayer = window.dataLayer || [];
      window.gtag = function (...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag('js', new Date());
    }
    try {
      window.gtag?.('config', gaId);
    } catch {
      // Safe fallback
    }
  }

  // Custom <head> & <body> scripts
  injectCustomSnippet(document.head, 'head', settings.customHeadScript);
  injectCustomSnippet(document.body, 'body', settings.customBodyScript);
}

export async function trackEvent(
  eventName: string,
  payload: Record<string, string | number | boolean> = {},
  activeSettings?: PixelSettings
): Promise<TrackingEventLog> {
  const settings = activeSettings ?? dataService.getCachedPixelSettings();
  const dispatchedPlatforms: string[] = [];

  if (settings.metaPixelEnabled && settings.metaPixelId.trim()) {
    dispatchedPlatforms.push(`Meta (${settings.metaPixelId.trim()})`);
    try {
      if (window.fbq) {
        const method = STANDARD_META_EVENTS.has(eventName)
          ? 'track'
          : 'trackCustom';
        window.fbq(method, eventName, payload);
      }
    } catch {
      // Ignore blocked third-party tracker errors
    }
  }

  if (settings.tiktokPixelEnabled && settings.tiktokPixelId.trim()) {
    dispatchedPlatforms.push(`TikTok (${settings.tiktokPixelId.trim()})`);
    try {
      if (window.ttq) {
        const mapped = STANDARD_TIKTOK_EVENTS.has(eventName)
          ? eventName === 'Lead'
            ? 'SubmitForm'
            : eventName
          : eventName;
        window.ttq.track(mapped, payload);
      }
    } catch {
      // Ignore blocked third-party tracker errors
    }
  }

  if (settings.ga4Enabled && settings.ga4MeasurementId.trim()) {
    dispatchedPlatforms.push(`GA4 (${settings.ga4MeasurementId.trim()})`);
    try {
      if (window.gtag) {
        window.gtag('event', eventName, payload);
      }
    } catch {
      // Ignore blocked third-party tracker errors
    }
  }

  if (dispatchedPlatforms.length === 0) {
    dispatchedPlatforms.push('Firestore Recorder (ยังไม่ได้เปิด Pixel)');
  }

  return dataService.appendTrackingLog(eventName, dispatchedPlatforms, payload);
}

export function validateThaiPhone(rawPhone: string): {
  valid: boolean;
  cleaned: string;
  formatted: string;
  error?: string;
} {
  const digits = rawPhone.replace(/[\s\-()]/g, '');
  if (!digits) {
    return {
      valid: false,
      cleaned: '',
      formatted: '',
      error: 'กรุณากรอกเบอร์โทรศัพท์',
    };
  }
  if (!/^\d+$/.test(digits)) {
    return {
      valid: false,
      cleaned: digits,
      formatted: rawPhone,
      error: 'กรุณากรอกเฉพาะตัวเลข (สามารถใส่ขีดคั่นได้)',
    };
  }

  const isMobile = /^(06|08|09)\d{8}$/.test(digits);
  const isLandline = /^(02|03|04|05|07)\d{7}$/.test(digits);

  if (isMobile) {
    return {
      valid: true,
      cleaned: digits,
      formatted: `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`,
    };
  }

  if (isLandline) {
    const formatted = digits.startsWith('02')
      ? `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`
      : `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
    return {
      valid: true,
      cleaned: digits,
      formatted,
    };
  }

  return {
    valid: false,
    cleaned: digits,
    formatted: rawPhone,
    error:
      'รูปแบบเบอร์โทรไทยไม่ถูกต้อง (มือถือ 10 หลักขึ้นต้น 06/08/09 หรือเบอร์บ้าน 9 หลักขึ้นต้น 02-07)',
  };
}
