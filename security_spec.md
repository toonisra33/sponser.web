# Security Specification — Pathway Blueprint VSL Funnel & Admin CRM

## 1. Data Invariants

1. **Lead PII Isolation**: Documents in `/leads/{leadId}` contain PII (`fullName`, `phone`, `lineOrEmail`). No unauthenticated visitor or non-admin user may ever `get`, `list`, `update`, or `delete` any document in `/leads`.
2. **Public Lead Intake Integrity**: Unauthenticated public visitors may ONLY `create` documents in `/leads/{leadId}` with `pdpaAccepted == true`, `status == 'ใหม่'`, `notes == ''`, strict key allowlist, bounded string lengths, valid Thai phone pattern, valid contact slot enum, `watchPercent` in `0..100`, and server timestamp `createdAt == request.time` and `updatedAt == request.time`.
3. **Immutable Lead Identity**: On admin `update` of `/leads/{leadId}`, only `status`, `notes`, and `updatedAt` (`== request.time`) may change. All registrant fields and `createdAt` remain strictly immutable.
4. **Admin RBAC & Email Verification**: All administrative privileges (`isAdmin()`) require `request.auth != null && request.auth.token.email_verified == true` AND either the bootstrapped owner email (`toonisra33@gmail.com`) or an existing record in `/admins/$(request.auth.uid)`. Self-assignment to `/admins/{uid}` is strictly forbidden.
5. **Settings Read/Write Separation**: `/settings/cms` and `/settings/pixels` allow single-document `get` for public rendering/pixel execution, forbid collection `list` and `delete`, and allow `create`/`update` strictly for verified admins with schema validation and `updatedAt == request.time`.
6. **Tracking Events Append-Only**: `/trackingEvents/{eventId}` allows public `create` with bounded schema and `timestamp == request.time`, forbids `update`, and restricts `get`, `list`, and `delete` to verified admins.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Shadow Field Injection on Lead Create**: Public visitor sends valid lead fields plus `"isAdmin": true` or `"ghostField": "x"`.
2. **Status Forgery on Public Lead Create**: Public visitor creates a lead with `"status": "ปิดการขาย"` instead of `"ใหม่"`.
3. **PDPA Bypass**: Public visitor creates a lead with `"pdpaAccepted": false`.
4. **Client Timestamp Forgery**: Public visitor creates a lead with a backdated `createdAt` timestamp instead of `request.time`.
5. **Path Variable ID Poisoning**: Attacker creates `/leads/../../evil$id` or a 200-character document ID.
6. **Denial-of-Wallet Payload Oversize**: Attacker submits a `fullName` of 5,000 characters or `notes` of 10,000 characters.
7. **PII Blanket Read by Non-Admin**: Signed-in non-admin user attempts `get` or `list` on `/leads`.
8. **Email Spoofing Attack**: Attacker authenticates with `email: "toonisra33@gmail.com"` but `email_verified: false` and attempts to read `/leads`.
9. **Self-Assigned Admin Escalation**: Non-admin authenticated user attempts `create` on `/admins/{theirUid}` with `role: "admin"`.
10. **Immutable Field Tampering on Lead Update**: Even an admin attempts to overwrite `createdAt` or `phone` on an existing lead.
11. **Public CMS Defacement**: Unauthenticated or non-admin user attempts `update` on `/settings/cms` or `list` on `/settings`.
12. **Value Poisoning on Tracking Event Array**: Attacker submits `/trackingEvents/{id}` with 50 elements in `platforms` or non-string array element `[123]` or invalid `eventName` containing script tags.
