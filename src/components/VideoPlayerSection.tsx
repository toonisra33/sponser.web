import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  Check,
  Clock,
  Film,
} from 'lucide-react';
import { VideoType } from '../types/funnel';

interface VideoPlayerSectionProps {
  videoType: VideoType;
  videoUrl: string;
  durationMinutes: number;
  watchPercent: number;
  onWatchPercentChange: (percent: number) => void;
  onTrackEvent: (
    eventName: string,
    payload: Record<string, string | number | boolean>
  ) => void;
}

const DEMO_TOTAL_SECONDS = 60;

const DEMO_CHAPTERS = [
  {
    minPct: 0,
    maxPct: 25,
    chapter: 'บทที่ 1 / 4',
    title: 'โครงสร้างเวลา 60–90 นาทีสำหรับคนทำงานประจำ',
    summary:
      'วางตารางปฏิบัติการหลังเลิกงานแบบไม่กระทบงานหลัก โดยเน้นงานที่สร้างผลลัพธ์ระยะยาวเป็นลำดับแรก',
  },
  {
    minPct: 25,
    maxPct: 50,
    chapter: 'บทที่ 2 / 4',
    title: 'เกณฑ์ประเมินความเสี่ยงและโมเดลธุรกิจก่อนเริ่มลงมือ',
    summary:
      'วิเคราะห์ต้นทุนคงที่ ความต้องการจริงของกลุ่มเป้าหมาย และกรอบเวลาคุ้มทุนอย่างเป็นเหตุเป็นผล',
  },
  {
    minPct: 50,
    maxPct: 75,
    chapter: 'บทที่ 3 / 4',
    title: 'การวางระบบการทำงานที่วัดผลและทำซ้ำได้',
    summary:
      'เปลี่ยนการทำงานแบบลองผิดลองถูกให้เป็นขั้นตอนมาตรฐาน ตั้งแต่การสื่อสาร การติดตามผล และการพัฒนาทักษะ',
  },
  {
    minPct: 75,
    maxPct: 101,
    chapter: 'บทที่ 4 / 4',
    title: 'แผนปฏิบัติการ 90 วันแรกและการประเมินความพร้อม',
    summary:
      'ลำดับเป้าหมายในเดือนที่ 1–3 พร้อมขั้นตอนการปรึกษารายบุคคลเพื่อวางแผนให้เหมาะกับบริบทของแต่ละคน',
  },
];

const MILESTONES = [
  { value: 25, eventName: 'VideoProgress_25%', label: '25%' },
  { value: 50, eventName: 'VideoProgress_50%', label: '50%' },
  { value: 75, eventName: 'VideoProgress_75%', label: '75%' },
] as const;

function parseYouTubeId(url: string): string | null {
  if (!url.trim()) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = url.match(regex);
    if (match?.[1]) return match[1];
  }
  return null;
}

function parseVimeoId(url: string): string | null {
  if (!url.trim()) return null;
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match?.[1] ?? null;
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function VideoPlayerSection({
  videoType,
  videoUrl,
  durationMinutes,
  watchPercent,
  onWatchPercentChange,
  onTrackEvent,
}: VideoPlayerSectionProps) {
  const [imgError, setImgError] = useState(false);

  // Demo player state
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoTime, setDemoTime] = useState(0);
  const [demoMuted, setDemoMuted] = useState(false);
  const [demoSpeed, setDemoSpeed] = useState<1 | 2 | 4>(1);

  // Embed player state (YouTube / Vimeo)
  const [embedStarted, setEmbedStarted] = useState(false);
  const [embedTimerActive, setEmbedTimerActive] = useState(false);
  const [embedElapsed, setEmbedElapsed] = useState(0);

  // Track which milestones have been fired in this session
  const firedViewContentRef = useRef(false);
  const firedMilestonesRef = useRef<Set<number>>(new Set());
  const maxWatchedRef = useRef(watchPercent);
  const mp4Ref = useRef<HTMLVideoElement | null>(null);

  const effectiveTotalEmbedSeconds = Math.max(60, durationMinutes * 60);

  // Sync incoming watchPercent reset if needed
  useEffect(() => {
    if (watchPercent > maxWatchedRef.current) {
      maxWatchedRef.current = watchPercent;
    }
  }, [watchPercent]);

  // Helper to update progress and fire ViewContent / 25% / 50% / 75% events
  const registerProgress = (nextPct: number, sourceLabel: string) => {
    const clamped = Math.min(100, Math.max(0, Math.round(nextPct)));
    if (clamped > maxWatchedRef.current) {
      maxWatchedRef.current = clamped;
      onWatchPercentChange(clamped);
    }

    MILESTONES.forEach((m) => {
      if (clamped >= m.value && !firedMilestonesRef.current.has(m.value)) {
        firedMilestonesRef.current.add(m.value);
        onTrackEvent(m.eventName, {
          watch_percent: m.value,
          video_type: sourceLabel,
        });
      }
    });
  };

  const fireViewContentOnce = (sourceLabel: string) => {
    if (!firedViewContentRef.current) {
      firedViewContentRef.current = true;
      onTrackEvent('ViewContent', {
        content_name: 'VSL_Educational_Presentation',
        video_type: sourceLabel,
      });
    }
  };

  // Demo Player playback loop
  useEffect(() => {
    if (videoType !== 'demo' || !demoPlaying) return;

    const interval = window.setInterval(() => {
      setDemoTime((prev) => {
        const next = prev + 0.25 * demoSpeed;
        if (next >= DEMO_TOTAL_SECONDS) {
          setDemoPlaying(false);
          registerProgress(100, 'demo');
          return DEMO_TOTAL_SECONDS;
        }
        registerProgress((next / DEMO_TOTAL_SECONDS) * 100, 'demo');
        return next;
      });
    }, 250);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoType, demoPlaying, demoSpeed]);

  // YouTube / Vimeo fallback elapsed timer
  useEffect(() => {
    if (
      (videoType !== 'youtube' && videoType !== 'vimeo') ||
      !embedStarted ||
      !embedTimerActive
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setEmbedElapsed((prev) => {
        const next = prev + 1;
        registerProgress(
          (next / effectiveTotalEmbedSeconds) * 100,
          videoType
        );
        if (next >= effectiveTotalEmbedSeconds) {
          setEmbedTimerActive(false);
          return effectiveTotalEmbedSeconds;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoType, embedStarted, embedTimerActive, effectiveTotalEmbedSeconds]);

  // Reset embed cover when CMS video source/URL changes
  useEffect(() => {
    setEmbedStarted(false);
    setEmbedTimerActive(false);
    setEmbedElapsed(0);
    setDemoPlaying(false);
  }, [videoType, videoUrl]);

  const demoPercent = Math.min(100, (demoTime / DEMO_TOTAL_SECONDS) * 100);
  const activeChapter =
    DEMO_CHAPTERS.find(
      (ch) => demoPercent >= ch.minPct && demoPercent < ch.maxPct
    ) ?? DEMO_CHAPTERS[DEMO_CHAPTERS.length - 1];

  const handleToggleDemoPlay = () => {
    if (demoTime >= DEMO_TOTAL_SECONDS) {
      setDemoTime(0);
    }
    if (!demoPlaying) {
      fireViewContentOnce('demo');
    }
    setDemoPlaying((prev) => !prev);
  };

  const handleScrubDemo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    const nextSec = (val / 100) * DEMO_TOTAL_SECONDS;
    setDemoTime(nextSec);
    fireViewContentOnce('demo');
    registerProgress(val, 'demo');
  };

  const youtubeId = videoType === 'youtube' ? parseYouTubeId(videoUrl) : null;
  const vimeoId = videoType === 'vimeo' ? parseVimeoId(videoUrl) : null;

  const renderPosterBackdrop = () => (
    <>
      {!imgError ? (
        <img
          src="/src/assets/images/vsl_briefing_backdrop_1796711344117.jpg"
          alt="พื้นที่ทำงานสำหรับวิดีโอบรรยายเชิงการศึกษา Pathway Blueprint"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/35" />
    </>
  );

  return (
    <section aria-label="วิดีโอบรรยายเชิงการศึกษา" className="w-full">
      {/* 16:9 Video Frame */}
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/80 shadow-xl">
        {/* MODE 1: Built-in Interactive Demo Player */}
        {videoType === 'demo' && (
          <div className="relative w-full h-full select-none">
            {renderPosterBackdrop()}

            {/* Top subtle label */}
            <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-4 text-xs text-slate-200/90">
              <span className="font-medium tracking-wide">
                โหมดวิดีโอสาธิต (Demo Presentation) · {activeChapter.chapter}
              </span>
              <span className="font-mono tabular-nums text-slate-300">
                {formatClock(demoTime)} / {formatClock(DEMO_TOTAL_SECONDS)}
              </span>
            </div>

            {/* Center Presentation Content */}
            <div className="relative z-10 flex flex-col items-center justify-center text-center h-[calc(100%-88px)] px-5 sm:px-10">
              {!demoPlaying && demoTime === 0 ? (
                <div className="max-w-lg space-y-4">
                  <p className="text-xs sm:text-sm font-medium text-teal-300">
                    วิดีโอบรรยายเชิงการศึกษา · ความยาวสาธิต 1 นาที
                  </p>
                  <h3 className="text-lg sm:text-2xl font-bold text-white leading-snug">
                    กรอบแนวคิดการวางโครงสร้างอาชีพเสริมควบคู่งานประจำ
                  </h3>
                  <button
                    type="button"
                    onClick={handleToggleDemoPlay}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-teal-600 hover:bg-teal-500 text-white text-sm sm:text-base font-semibold rounded-xl shadow-lg transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    เริ่มรับชมวิดีโอบรรยาย
                  </button>
                </div>
              ) : (
                <div className="max-w-xl space-y-3">
                  <p className="text-xs font-medium text-teal-300">
                    {activeChapter.chapter}
                  </p>
                  <h3 className="text-base sm:text-2xl font-bold text-white leading-snug">
                    {activeChapter.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-lg mx-auto">
                    {activeChapter.summary}
                  </p>
                  {!demoPlaying && (
                    <button
                      type="button"
                      onClick={handleToggleDemoPlay}
                      className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {demoTime >= DEMO_TOTAL_SECONDS ? (
                        <>
                          <RotateCcw className="w-4 h-4" />
                          รับชมอีกครั้ง
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" />
                          เล่นต่อ
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Controls Bar */}
            <div className="absolute bottom-0 inset-x-0 z-20 bg-slate-950/85 backdrop-blur-sm border-t border-white/10 px-4 sm:px-5 py-2.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleDemoPlay}
                  aria-label={demoPlaying ? 'หยุดชั่วคราว' : 'เล่นวิดีโอ'}
                  className="p-1.5 text-white hover:text-teal-300 transition-colors cursor-pointer shrink-0"
                >
                  {demoPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(demoPercent)}
                  onChange={handleScrubDemo}
                  aria-label="แถบเวลาวิดีโอ"
                  className="flex-1 h-1.5 accent-teal-500 bg-slate-700 rounded-lg cursor-pointer"
                />

                <button
                  type="button"
                  onClick={() =>
                    setDemoSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))
                  }
                  aria-label="ปรับความเร็ววิดีโอ"
                  className="px-2 py-1 text-xs font-mono tabular-nums text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {demoSpeed}x
                </button>

                <button
                  type="button"
                  onClick={() => setDemoMuted((m) => !m)}
                  aria-label={demoMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
                  className="p-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  {demoMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: YouTube */}
        {videoType === 'youtube' && (
          <div className="relative w-full h-full">
            {!youtubeId ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-200">
                <Film className="w-10 h-10 text-teal-400 mb-3" />
                <p className="text-sm font-semibold">
                  ยังไม่ได้ตั้งค่าลิงก์ YouTube ที่ถูกต้อง
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-md">
                  กรุณาเข้าไปที่ระบบหลังบ้าน (Admin &gt; แก้ไขเนื้อหา) เพื่อใส่ลิงก์ YouTube เช่น https://www.youtube.com/watch?v=... หรือเลือกใช้โหมด Demo Player
                </p>
              </div>
            ) : !embedStarted ? (
              <div className="relative w-full h-full flex flex-col items-center justify-center text-center px-6">
                {renderPosterBackdrop()}
                <div className="relative z-10 max-w-md space-y-4">
                  <p className="text-xs text-teal-300 font-medium">
                    YouTube Presentation · ความยาวโดยประมาณ {durationMinutes} นาที
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEmbedStarted(true);
                      setEmbedTimerActive(true);
                      fireViewContentOnce('youtube');
                    }}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-teal-600 hover:bg-teal-500 text-white text-sm sm:text-base font-semibold rounded-xl shadow-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    คลิกเพื่อเริ่มเล่นวิดีโอ YouTube
                  </button>
                </div>
              </div>
            ) : (
              <iframe
                src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`}
                title="วิดีโอบรรยาย YouTube"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            )}
          </div>
        )}

        {/* MODE 3: Vimeo */}
        {videoType === 'vimeo' && (
          <div className="relative w-full h-full">
            {!vimeoId ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-200">
                <Film className="w-10 h-10 text-teal-400 mb-3" />
                <p className="text-sm font-semibold">
                  ยังไม่ได้ตั้งค่าลิงก์ Vimeo ที่ถูกต้อง
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-md">
                  กรุณาเข้าไปที่ระบบหลังบ้าน (Admin &gt; แก้ไขเนื้อหา) เพื่อใส่ลิงก์ Vimeo เช่น https://vimeo.com/123456789 หรือเลือกใช้โหมด Demo Player
                </p>
              </div>
            ) : !embedStarted ? (
              <div className="relative w-full h-full flex flex-col items-center justify-center text-center px-6">
                {renderPosterBackdrop()}
                <div className="relative z-10 max-w-md space-y-4">
                  <p className="text-xs text-teal-300 font-medium">
                    Vimeo Presentation · ความยาวโดยประมาณ {durationMinutes} นาที
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEmbedStarted(true);
                      setEmbedTimerActive(true);
                      fireViewContentOnce('vimeo');
                    }}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-teal-600 hover:bg-teal-500 text-white text-sm sm:text-base font-semibold rounded-xl shadow-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    คลิกเพื่อเริ่มเล่นวิดีโอ Vimeo
                  </button>
                </div>
              </div>
            ) : (
              <iframe
                src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1&title=0&byline=0&portrait=0`}
                title="วิดีโอบรรยาย Vimeo"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            )}
          </div>
        )}

        {/* MODE 4: Direct MP4 */}
        {videoType === 'mp4' && (
          <div className="relative w-full h-full">
            {!videoUrl.trim() ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-200">
                <Film className="w-10 h-10 text-teal-400 mb-3" />
                <p className="text-sm font-semibold">
                  ยังไม่ได้ตั้งค่าลิงก์ไฟล์วิดีโอ MP4
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-md">
                  กรุณาเข้าไปที่ระบบหลังบ้าน (Admin &gt; แก้ไขเนื้อหา) เพื่อใส่ URL ของไฟล์ .mp4 โดยตรง
                </p>
              </div>
            ) : (
              <video
                ref={mp4Ref}
                src={videoUrl.trim()}
                controls
                playsInline
                onPlay={() => fireViewContentOnce('mp4')}
                onTimeUpdate={(e) => {
                  const vid = e.currentTarget;
                  if (vid.duration && Number.isFinite(vid.duration)) {
                    registerProgress(
                      (vid.currentTime / vid.duration) * 100,
                      'mp4'
                    );
                  }
                }}
                className="w-full h-full object-contain bg-black"
              />
            )}
          </div>
        )}
      </div>

      {/* Watch Progress Tracking Strip (25% / 50% / 75%) */}
      <div className="mt-4 bg-white border border-slate-200 rounded-xl px-4 sm:px-5 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 mb-2.5">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-teal-700 shrink-0" />
            <span className="font-medium text-slate-800">
              ความคืบหน้าการรับชมวิดีโอ
            </span>
            {(videoType === 'youtube' || videoType === 'vimeo') &&
              embedStarted && (
                <button
                  type="button"
                  onClick={() => setEmbedTimerActive((a) => !a)}
                  className="text-xs text-teal-700 hover:text-teal-900 underline underline-offset-2 ml-1 cursor-pointer whitespace-nowrap"
                >
                  {embedTimerActive ? 'หยุดตัวจับเวลาชั่วคราว' : 'จับเวลาต่อ'}
                </button>
              )}
          </div>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            รับชมแล้ว {watchPercent}%
          </span>
        </div>

        {/* Progress Bar Track */}
        <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-600 rounded-full transition-all duration-200"
            style={{ width: `${watchPercent}%` }}
          />
          <div className="absolute inset-y-0 left-1/4 w-px bg-white/80" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/80" />
          <div className="absolute inset-y-0 left-3/4 w-px bg-white/80" />
        </div>

        {/* Milestone Indicators (Clean unboxed editorial layout with explicit text+icon state) */}
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
          {MILESTONES.map((m) => {
            const reached = watchPercent >= m.value;
            return (
              <div
                key={m.value}
                className={`flex items-center gap-1.5 ${
                  reached ? 'text-teal-800 font-medium' : 'text-slate-500'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                    reached
                      ? 'bg-teal-600 text-white'
                      : 'border border-slate-300 text-transparent'
                  }`}
                >
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
                <span className="font-mono tabular-nums">{m.label}</span>
                <span className="hidden sm:inline text-slate-400">·</span>
                <span className="hidden sm:inline truncate">
                  {reached ? 'บันทึกแล้ว' : 'รอรับชม'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
