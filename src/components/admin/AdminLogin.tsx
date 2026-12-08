import { useState } from 'react';
import { Lock, ArrowLeft, KeyRound } from 'lucide-react';

interface AdminLoginProps {
  brandName: string;
  onLoginSuccess: () => void;
  onBackToLanding: () => void;
}

const DEMO_EMAIL = 'admin@pathwayblueprint.co';
const DEMO_PASS = 'admin1234';

export function AdminLogin({
  brandName,
  onLoginSuccess,
  onBackToLanding,
}: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleFillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASS);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      email.trim().toLowerCase() === DEMO_EMAIL &&
      password === DEMO_PASS
    ) {
      setError('');
      onLoginSuccess();
    } else {
      setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้งหรือใช้ปุ่มเติมบัญชีทดสอบ');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          กลับสู่หน้า Landing Page
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-teal-400 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">
                เข้าสู่ระบบหลังบ้าน
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {brandName} · Admin Console
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                อีเมลผู้ดูแลระบบ
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@pathwayblueprint.co"
                className="w-full px-4 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                รหัสผ่าน
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-600"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 leading-relaxed"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              เข้าสู่ระบบ
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
              <span>บัญชีสำหรับทดสอบระบบ</span>
              <span className="font-mono text-slate-700">
                {DEMO_EMAIL} / {DEMO_PASS}
              </span>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold rounded-xl border border-teal-200 transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              เติมบัญชีทดสอบอัตโนมัติ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
