import { useState } from 'react';
import {
  BarChart3,
  Users,
  Radio,
  FileEdit,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import {
  CMSContent,
  Lead,
  PixelSettings,
  TrackingEventLog,
} from '../../types/funnel';
import { OverviewTab } from './OverviewTab';
import { LeadsTab } from './LeadsTab';
import { PixelTab } from './PixelTab';
import { CmsTab } from './CmsTab';

type AdminTabId = 'overview' | 'leads' | 'pixels' | 'cms';

interface AdminDashboardProps {
  cms: CMSContent;
  leads: Lead[];
  pixelSettings: PixelSettings;
  trackingLogs: TrackingEventLog[];
  adminEmail: string;
  seeding: boolean;
  onUpdateLead: (
    id: string,
    patch: Partial<Pick<Lead, 'status' | 'notes'>>
  ) => void;
  onDeleteLead: (id: string) => void;
  onSeedSampleLeads: () => void;
  onSavePixelSettings: (next: PixelSettings) => void;
  onFireTestEvent: (eventName: string) => void;
  onClearLogs: () => void;
  onSaveCms: (next: CMSContent) => void;
  onResetCms: () => void;
  onBackToLanding: () => void;
  onLogout: () => void;
  onNotify: (type: 'success' | 'info' | 'error', title: string, message?: string) => void;
}

const TABS: {
  id: AdminTabId;
  label: string;
  shortLabel: string;
  icon: typeof BarChart3;
}[] = [
  { id: 'overview', label: 'ภาพรวม (Overview)', shortLabel: 'ภาพรวม', icon: BarChart3 },
  { id: 'leads', label: 'จัดการรายชื่อ (Leads)', shortLabel: 'รายชื่อ', icon: Users },
  { id: 'pixels', label: 'Pixel & Tracking', shortLabel: 'Pixel', icon: Radio },
  { id: 'cms', label: 'แก้ไขเนื้อหา (CMS)', shortLabel: 'เนื้อหา', icon: FileEdit },
];

export function AdminDashboard({
  cms,
  leads,
  pixelSettings,
  trackingLogs,
  adminEmail,
  seeding,
  onUpdateLead,
  onDeleteLead,
  onSeedSampleLeads,
  onSavePixelSettings,
  onFireTestEvent,
  onClearLogs,
  onSaveCms,
  onResetCms,
  onBackToLanding,
  onLogout,
  onNotify,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');

  const currentTabMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-slate-900 text-slate-200 border-r border-slate-800 shrink-0">
        <div className="h-16 px-6 flex items-center gap-2.5 border-b border-slate-800">
          <span className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-sm font-[var(--font-display)]">
            P
          </span>
          <span className="font-bold text-white truncate font-[var(--font-display)]">
            {cms.brandName}
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="เมนูระบบหลังบ้าน">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-1">
          {adminEmail && (
            <p className="px-3.5 py-1 text-[11px] font-mono text-slate-400 truncate">
              {adminEmail}
            </p>
          )}
          <button
            type="button"
            onClick={onBackToLanding}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            ดูหน้า Landing Page
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-slate-400 hover:text-red-300 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            ออกจากระบบ
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-400 hidden sm:inline">ระบบหลังบ้าน</span>
            <span className="text-slate-300 hidden sm:inline">/</span>
            <h1 className="font-semibold text-slate-900 truncate">
              {currentTabMeta.label}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ดูหน้า Landing</span>
              <span className="sm:hidden">หน้าเว็บ</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              aria-label="ออกจากระบบ"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Mobile Tab Strip */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-3 py-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && <OverviewTab leads={leads} />}

          {activeTab === 'leads' && (
            <LeadsTab
              leads={leads}
              onUpdateLead={onUpdateLead}
              onDeleteLead={onDeleteLead}
              onSeedSampleLeads={onSeedSampleLeads}
              seeding={seeding}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'pixels' && (
            <PixelTab
              key={JSON.stringify(pixelSettings)}
              settings={pixelSettings}
              logs={trackingLogs}
              onSaveSettings={onSavePixelSettings}
              onFireTestEvent={onFireTestEvent}
              onClearLogs={onClearLogs}
            />
          )}

          {activeTab === 'cms' && (
            <CmsTab
              key={JSON.stringify(cms)}
              cms={cms}
              onSaveCms={onSaveCms}
              onResetCms={onResetCms}
            />
          )}
        </main>
      </div>
    </div>
  );
}
