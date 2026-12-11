/**
 * Phase 0 Security Verification Spec — Pathway Blueprint Firestore Rules
 * Verifies the "Dirty Dozen" adversarial payloads and authorized workflows
 * against firestore.rules invariants.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  actor: 'public' | 'nonAdminUser' | 'unverifiedSpoofAdmin' | 'verifiedAdmin';
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Lead Create',
    actor: 'public',
    operation: 'create',
    path: '/leads/lead_shadow_01',
    payload: {
      fullName: 'สมชาย ทดสอบ',
      phone: '081-234-5678',
      lineOrEmail: 'somchai',
      contactSlot: 'เย็น 17:00-20:00',
      pdpaAccepted: true,
      utm_source: 'facebook',
      utm_medium: 'cpc',
      utm_campaign: 'test',
      watchPercent: 50,
      status: 'ใหม่',
      notes: '',
      ghostField: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Status Forgery on Public Lead Create',
    actor: 'public',
    operation: 'create',
    path: '/leads/lead_status_forge',
    payload: {
      fullName: 'สมชาย ทดสอบ',
      phone: '081-234-5678',
      lineOrEmail: 'somchai',
      contactSlot: 'เย็น 17:00-20:00',
      pdpaAccepted: true,
      utm_source: 'direct',
      utm_medium: 'none',
      utm_campaign: 'organic',
      watchPercent: 100,
      status: 'ปิดการขาย',
      notes: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'PDPA Consent Bypass',
    actor: 'public',
    operation: 'create',
    path: '/leads/lead_no_pdpa',
    payload: {
      fullName: 'สมชาย ทดสอบ',
      phone: '081-234-5678',
      lineOrEmail: 'somchai',
      contactSlot: 'เช้า 09:00-12:00',
      pdpaAccepted: false,
      utm_source: 'direct',
      utm_medium: 'none',
      utm_campaign: 'organic',
      watchPercent: 10,
      status: 'ใหม่',
      notes: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Client Timestamp Forgery on Lead Create',
    actor: 'public',
    operation: 'create',
    path: '/leads/lead_fake_time',
    payload: {
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
      fullName: 'สมชาย ทดสอบ',
      phone: '081-234-5678',
      lineOrEmail: 'somchai',
      contactSlot: 'เช้า 09:00-12:00',
      pdpaAccepted: true,
      utm_source: 'direct',
      utm_medium: 'none',
      utm_campaign: 'organic',
      watchPercent: 10,
      status: 'ใหม่',
      notes: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Path Variable ID Poisoning',
    actor: 'public',
    operation: 'create',
    path: `/leads/${'a'.repeat(160)}`,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Denial-of-Wallet Oversized fullName',
    actor: 'public',
    operation: 'create',
    path: '/leads/lead_oversize',
    payload: {
      fullName: 'ก'.repeat(500),
      phone: '081-234-5678',
      lineOrEmail: 'somchai',
      contactSlot: 'เช้า 09:00-12:00',
      pdpaAccepted: true,
      utm_source: 'direct',
      utm_medium: 'none',
      utm_campaign: 'organic',
      watchPercent: 0,
      status: 'ใหม่',
      notes: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'PII Blanket Read by Non-Admin',
    actor: 'nonAdminUser',
    operation: 'list',
    path: '/leads',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Email Spoofing Attack (email_verified == false)',
    actor: 'unverifiedSpoofAdmin',
    operation: 'get',
    path: '/leads/lead_001',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Self-Assigned Admin Privilege Escalation',
    actor: 'nonAdminUser',
    operation: 'create',
    path: '/admins/attacker_uid',
    payload: {
      email: 'attacker@example.com',
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Field Tampering on Lead Update',
    actor: 'verifiedAdmin',
    operation: 'update',
    path: '/leads/lead_001',
    payload: {
      phone: '099-999-9999',
      status: 'ติดต่อแล้ว',
      notes: 'updated',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Public CMS Defacement Attempt',
    actor: 'nonAdminUser',
    operation: 'update',
    path: '/settings/cms',
    payload: {
      brandName: 'Hacked',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Value Poisoning on Tracking Event Array',
    actor: 'public',
    operation: 'create',
    path: '/trackingEvents/evt_poison',
    payload: {
      eventName: '<script>alert(1)</script>',
      platforms: [123, 456, 789, 101, 112, 131],
      payload: {},
    },
    expected: 'PERMISSION_DENIED',
  },
];
