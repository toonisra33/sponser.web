import { useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { Lock, ArrowLeft, ShieldAlert, LogOut, Loader2 } from 'lucide-react';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIREBASE_PROJECT_ID,
  googleProvider,
} from '../../firebase';

interface AdminLoginProps {
  brandName: string;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  onBackToLanding: () => void;
}

export function AdminLogin({
  brandName,
  authReady,
  user,
  isAdmin,
  onBackToLanding,
}: AdminLoginProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('คุณปิดหน้าต่างเข้าสู่ระบบ Google ก่อนดำเนินการเสร็จสิ้น');
      } else if (code === 'auth/popup-blocked') {
        setError(
          'เบราว์เซอร์บล็อกหน้าต่างป๊อปอัป กรุณาอนุญาตป๊อปอัปสำหรับเว็บไซต์นี้แล้วลองอีกครั้ง'
        );
      } else {
        setError(
          'ไม่สามารถเข้าสู่ระบบด้วย Google ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง'
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOutAndRetry = async () => {
    setError('');
    await signOut(auth);
  };

  const isUnauthorizedSignedIn = authReady && Boolean(user) && !isAdmin;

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

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-teal-400 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-slate-900 leading-tight truncate">
                เข้าสู่ระบบหลังบ้าน
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {brandName} · Firebase Admin Auth
              </p>
            </div>
          </div>

          {!authReady ? (
            <div className="py-8 flex flex-col items-center justify-center gap-3 text-slate-600">
              <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
              <p className="text-xs">กำลังตรวจสอบสถานะการเข้าสู่ระบบ...</p>
            </div>
          ) : isUnauthorizedSignedIn ? (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ</span>
                </div>
                <p className="text-xs text-amber-900/90 leading-relaxed">
                  คุณเข้าสู่ระบบด้วย{' '}
                  <span className="font-mono font-semibold">
                    {user?.email || 'ไม่ระบุอีเมล'}
                  </span>{' '}
                  ซึ่งยังไม่ได้รับสิทธิ์ Admin กรุณาเปลี่ยนไปใช้บัญชีผู้ดูแลหลัก (
                  <span className="font-mono">{BOOTSTRAPPED_ADMIN_EMAIL}</span>)
                </p>
              </div>

              <button
                type="button"
                onClick={handleSignOutAndRetry}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                ออกจากระบบและเปลี่ยนบัญชี Google
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                เข้าสู่ระบบด้วยบัญชี Google ของผู้ดูแลเพื่อจัดการรายชื่อลูกค้า (Leads), ตั้งค่า Pixel และแก้ไขเนื้อหาเว็บไซต์ผ่าน Firebase Firestore แบบเรียลไทม์
              </p>

              {error && (
                <div
                  role="alert"
                  className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 leading-relaxed"
                >
                  {error}
                </div>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-3 py-3 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {signingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>กำลังเปิดหน้าต่าง Google Sign-In...</span>
                  </>
                ) : (
                  <>
                    <svg
                      className="w-4 h-4 shrink-0"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                      />
                    </svg>
                    <span>เข้าสู่ระบบผู้ดูแลด้วย Google</span>
                  </>
                )}
              </button>

              <div className="pt-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
                <p>
                  โปรเจกต์ที่เชื่อมต่อ:{' '}
                  <span className="font-medium text-slate-700">
                    Sponser new web atomy
                  </span>
                </p>
                <p className="font-mono text-[11px] text-slate-400">
                  Project ID: {FIREBASE_PROJECT_ID}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
