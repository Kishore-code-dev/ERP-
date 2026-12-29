import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  PORTAL_ACCOUNTS,
  PortalUserAccount,
  authenticatePortalUser,
} from './portalAuth';

interface Props {
  onAuthenticated: (user: PortalUserAccount) => void;
}

const VIDEO_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/197f7e27-faac-4bdc-916c-615ac962bf86.mp4';
const FALLBACK_PLATE_URL = '/assets/aistudio/image_2754e040.png';
const REMEMBER_EMAIL_KEY = 'omnicenter_remember_email_v1';

const HERO_SLIDES = [
  {
    line1: 'Monitor Smarter.',
    line2: 'Govern Anywhere.',
    subline:
      'From school rooftop arrays to state command centers, our unified MIS platform keeps teams aligned across every zone.',
  },
  {
    line1: 'Baseline vs Forecast.',
    line2: 'Zero Blind Spots.',
    subline:
      'Track EPC milestones, Gantt schedule deviations, and district commissioning readiness in real time across 9,500 schools.',
  },
  {
    line1: 'Role-Locked Portals.',
    line2: 'Audit-Grade Control.',
    subline:
      'Purpose-built workspaces for Nodal Authorities, Regional Managers, Contractors, Warehouses, and Field Engineers.',
  },
];

export const WaveLogoMark: React.FC<{ className?: string }> = ({
  className = 'w-9 h-9',
}) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <defs>
      <clipPath id="waveLogoClip">
        <circle cx="20" cy="20" r="11.5" />
      </clipPath>
      <linearGradient id="omniAmberTileGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff1d0" />
        <stop offset="52%" stopColor="#f6d48f" />
        <stop offset="100%" stopColor="#c97834" />
      </linearGradient>
    </defs>
    <rect
      x="2"
      y="2"
      width="36"
      height="36"
      rx="11"
      fill="#090807"
      stroke="rgba(246, 212, 143, 0.48)"
      strokeWidth="1.4"
    />
    <g
      clipPath="url(#waveLogoClip)"
      fill="none"
      stroke="url(#omniAmberTileGrad)"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <polyline points="6,11 11,9 15,12 20,9 25,12 29,9 34,11" />
      <polyline points="6,15 11,13 15,16 20,13 25,16 29,13 34,15" />
      <polyline points="6,19 11,17 15,20 20,17 25,20 29,17 34,19" />
      <polyline points="6,23 11,21 15,24 20,21 25,24 29,21 34,23" />
      <polyline points="6,27 11,25 15,28 20,25 25,28 29,25 34,27" />
      <polyline points="6,31 11,29 15,32 20,29 25,32 29,29 34,31" />
    </g>
  </svg>
);

const HeroAmberBrandTile: React.FC = () => (
  <svg
    viewBox="0 0 48 48"
    className="w-7 h-7 sm:w-[calc(44*var(--u))] sm:h-[calc(44*var(--u))] shrink-0"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="omniHeroCGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff1d0" />
        <stop offset="50%" stopColor="#f6d48f" />
        <stop offset="100%" stopColor="#c97834" />
      </linearGradient>
    </defs>
    <rect
      x="0"
      y="0"
      width="48"
      height="48"
      rx="12"
      fill="#090807"
      stroke="rgba(246, 212, 143, 0.35)"
      strokeWidth="1.2"
    />
    <path
      d="M24 12C17.37 12 12 17.37 12 24s5.37 12 12 12c4.42 0 8.29-2.39 10.37-5.95l-4.54-2.62A6.75 6.75 0 0 1 24 30.75a6.75 6.75 0 1 1 0-13.5c2.52 0 4.72 1.38 5.88 3.43l4.53-2.63C32.33 14.43 28.44 12 24 12Z"
      fill="url(#omniHeroCGrad)"
    />
  </svg>
);

const GoogleBrandMark: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      d="M21.8 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.5Z"
      fill="#241e19"
    />
    <path
      d="M12 22c2.76 0 5.08-.91 6.77-2.47l-3.3-2.56c-.91.61-2.08.98-3.47.98-2.67 0-4.93-1.8-5.74-4.22H2.85v2.64A10.22 10.22 0 0 0 12 22Z"
      fill="#72a1c7"
    />
    <path
      d="M6.26 13.73A6.15 6.15 0 0 1 5.94 12c0-.6.11-1.18.32-1.73V7.63H2.85A10.22 10.22 0 0 0 1.78 12c0 1.65.4 3.21 1.07 4.37l3.41-2.64Z"
      fill="#f6d48f"
    />
    <path
      d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.07 2.99 14.76 2 12 2A10.22 10.22 0 0 0 2.85 7.63l3.41 2.64C7.07 7.85 9.33 6.05 12 6.05Z"
      fill="#c97834"
    />
  </svg>
);

export const UnifiedLoginGate: React.FC<Props> = ({ onAuthenticated }) => {
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBER_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [selectedAcctId, setSelectedAcctId] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [plateSrc, setPlateSrc] = useState(FALLBACK_PLATE_URL);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showPlatformOverview, setShowPlatformOverview] = useState(false);
  const [modalMode, setModalMode] = useState<'forgot' | 'access' | null>(null);
  const [requestEmail, setRequestEmail] = useState('');

  useEffect(() => {
    if (error) setError(null);
  }, [email, password]);

  const finishLogin = (user: PortalUserAccount) => {
    try {
      if (rememberMe) localStorage.setItem(REMEMBER_EMAIL_KEY, user.email);
      else localStorage.removeItem(REMEMBER_EMAIL_KEY);
    } catch {
      // ignore storage failure
    }
    onAuthenticated(user);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = authenticatePortalUser(email, password);
    if (!res.ok || !res.user) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    setError(null);
    finishLogin(res.user);
  };

  const handleGoogleSignIn = () => {
    const adminAcct = PORTAL_ACCOUNTS[0];
    setSelectedAcctId(adminAcct.id);
    setEmail(adminAcct.email);
    setPassword(adminAcct.password);
    const res = authenticatePortalUser(adminAcct.email, adminAcct.password);
    if (res.ok && res.user) {
      finishLogin(res.user);
    } else {
      setError(res.error || 'Google Workspace verification failed.');
    }
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = (requestEmail || email || 'your address').trim();
    setNotice(
      modalMode === 'forgot'
        ? `Password reset guidance dispatched to ${target}. Select a portal account below for instant access.`
        : `Workspace onboarding request logged for ${target}. Super Admin SA-00 will provision role scope.`
    );
    setModalMode(null);
    setRequestEmail('');
  };

  const slide = HERO_SLIDES[activeSlide];

  return (
    <div className="omni-login-stage relative min-h-[100dvh] lg:h-[100dvh] w-full bg-[#090807] text-white flex flex-col lg:flex-row overflow-x-hidden lg:overflow-hidden">
      {/* Full-bleed Architectural Plate & Smooth Looping Motion */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#090807] [transform:translateZ(0)] will-change-transform"
      >
        <img
          src={plateSrc}
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            if (plateSrc !== FALLBACK_PLATE_URL) setPlateSrc(FALLBACK_PLATE_URL);
          }}
          className="w-full h-full object-cover object-center select-none"
        />

        {!videoFailed && (
          <video
            src={VIDEO_URL}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`omni-login-video absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-[800ms] ease-out ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Measured Readability Washes (Left 150u, Top 140u, Warm Bottom 420u) */}
        <div
          className="absolute inset-y-0 left-0 pointer-events-none"
          style={{
            width: 'calc(420 * var(--u))',
            background:
              'linear-gradient(90deg, rgba(9, 12, 11, 0.72) 0%, rgba(9, 12, 11, 0.34) 42%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 top-0 pointer-events-none"
          style={{
            height: 'calc(160 * var(--u))',
            background:
              'linear-gradient(180deg, rgba(9, 12, 11, 0.65) 0%, rgba(9, 12, 11, 0.24) 65%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 pointer-events-none"
          style={{
            height: 'calc(420 * var(--u))',
            background:
              'linear-gradient(0deg, rgba(20, 10, 0, 0.56) 0%, rgba(9, 12, 11, 0.38) 48%, transparent 100%)',
          }}
        />
      </div>

      {/* Left Hero Column */}
      <section
        aria-label="OmniCenter Enterprise Introduction"
        className="relative z-10 flex-1 flex flex-col justify-between min-h-[195px] sm:min-h-[280px] lg:min-h-0 px-4 sm:px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 sm:py-6 lg:pt-[calc(57*var(--u))] lg:pb-[calc(54*var(--u))] lg:pl-[calc(92.5*var(--u))] lg:pr-[calc(56*var(--u))]"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2 sm:gap-4 omni-enter-up">
          <div className="flex items-center gap-2 lg:gap-[calc(14*var(--u))] min-w-0">
            <HeroAmberBrandTile />
            <span
              className="font-display text-white whitespace-nowrap text-[19px] sm:text-[clamp(22px,calc(35.5*var(--u)),38px)] leading-none"
              style={{
                fontWeight: 700,
                letterSpacing: 'calc(-0.95 * var(--u))',
              }}
            >
              OmniCenter
            </span>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowPlatformOverview((v) => !v)}
              className="inline-flex items-center gap-1 text-[#f6d48f] hover:text-white transition-colors whitespace-nowrap text-[12px] sm:text-[clamp(13px,calc(17.4*var(--u)),18px)]"
              style={{ fontWeight: 520 }}
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>
                <span className="hidden sm:inline">ENIL </span>Network Scope
              </span>
            </button>

            {showPlatformOverview && (
              <div className="absolute right-0 mt-3 w-[min(18rem,calc(100vw-2rem))] rounded-2xl bg-[#14110f]/95 backdrop-blur-lg border border-[#f6d48f]/30 p-4 text-xs text-white shadow-[0_24px_60px_rgba(0,0,0,0.68)] z-30">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-[#f6d48f]">
                    ENIL State Grid Deployment
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPlatformOverview(false)}
                    className="text-[#bcae9f] hover:text-white"
                    aria-label="Close network scope"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono tabular-nums text-[11px]">
                  <div className="p-2.5 rounded-xl bg-[#241e19]/80 border border-[#f6d48f]/20">
                    <div className="text-[#bcae9f] font-sans">Zones / Districts</div>
                    <div className="text-[#fff1d0] font-bold mt-0.5">4 / 26</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#241e19]/80 border border-[#f6d48f]/20">
                    <div className="text-[#bcae9f] font-sans">School Plants</div>
                    <div className="text-[#9bc3e2] font-bold mt-0.5">9,500</div>
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] text-[#e2d8cc] leading-relaxed">
                  Role-locked access governs Executive MIS, Completion Forecasting, and regional approvals.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom-Left Pitch */}
        <div className="mt-5 lg:mt-auto max-w-[calc(760*var(--u))]">
          <h1
            key={`headline-${activeSlide}`}
            className="font-display text-white"
            style={{
              fontWeight: 600,
              fontSize: 'clamp(30px, min(7.4vw, calc(58 * var(--u))), 62px)',
              lineHeight: 1.13,
              letterSpacing: 'calc(-2.0 * var(--u))',
            }}
          >
            <span className="block overflow-hidden">
              <span
                className="omni-enter-clip"
                style={{ animationDelay: '0.2s' }}
              >
                {slide.line1}
              </span>
            </span>
            <span className="block overflow-hidden">
              <span
                className="omni-enter-clip text-[#fae6ba]"
                style={{ animationDelay: '0.32s' }}
              >
                {slide.line2}
              </span>
            </span>
          </h1>

          <p
            key={`sub-${activeSlide}`}
            className="hidden sm:block [@media(max-height:700px)]:hidden text-white/90 omni-enter-up"
            style={{
              marginTop: 'calc(18 * var(--u))',
              fontSize: 'clamp(14px, calc(19.5 * var(--u)), 20px)',
              lineHeight: 1.38,
              fontWeight: 460,
              animationDelay: '0.44s',
            }}
          >
            {slide.subline}
          </p>

          {/* Interactive Slider Dots */}
          <div
            className="flex items-center omni-enter-up"
            style={{
              marginTop: 'calc(30 * var(--u))',
              gap: 'calc(9 * var(--u))',
              animationDelay: '0.52s',
            }}
            role="tablist"
            aria-label="Hero feature slides"
          >
            {HERO_SLIDES.map((s, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={s.line1}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${idx + 1}: ${s.line1}`}
                  onClick={() => setActiveSlide(idx)}
                  className="transition-all duration-200 rounded-full focus-visible:outline-[#f6d48f]"
                  style={{
                    height: 'max(7px, calc(9 * var(--u)))',
                    width: isActive
                      ? 'max(28px, calc(34.5 * var(--u)))'
                      : 'max(7px, calc(9 * var(--u)))',
                    backgroundColor: isActive
                      ? '#f6d48f'
                      : 'rgba(255, 255, 255, 0.55)',
                  }}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Right Log-In Card Column */}
      <aside
        aria-label="Portal Sign-In Card"
        className="relative z-10 w-full lg:w-[calc(742.4*var(--u))] shrink-0 px-3 sm:px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-0 lg:pt-[calc(18*var(--u))] lg:pr-[calc(18*var(--u))] lg:pb-[calc(22.5*var(--u))] lg:pl-0 flex"
      >
        <div className="omni-enter-card w-full bg-[#fdfbf7] text-[#090807] rounded-[22px] lg:rounded-[calc(22*var(--u))] shadow-[0_28px_72px_rgba(0,0,0,0.58)] border border-[#e2d8cc] flex flex-col justify-center overflow-y-auto px-5 py-5 sm:px-10 sm:py-6 lg:px-[calc(91.5*var(--u))] lg:py-[calc(28*var(--u))]">
          <form onSubmit={handleSubmit} className="w-full max-w-[calc(559*var(--u))] mx-auto">
            {/* Heading */}
            <div className="omni-enter-up" style={{ animationDelay: '0.24s' }}>
              <h2
                className="font-display text-[#090807]"
                style={{
                  fontWeight: 700,
                  fontSize: 'clamp(26px, calc(44 * var(--u)), 50.6px)',
                  lineHeight: 1.08,
                  letterSpacing: 'calc(-1.5 * var(--u))',
                }}
              >
                Welcome Back!
              </h2>
              <p
                className="text-[#5c5046] mt-1.5"
                style={{
                  fontSize: 'clamp(13px, calc(17 * var(--u)), 19px)',
                  lineHeight: 1.4,
                }}
              >
                Log in to manage ENIL solar operations and telemetry.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-3 p-2.5 rounded-xl bg-[#e86a38]/12 border border-[#e86a38]/40 text-[#090807] text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-[#e86a38] shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="mt-3 p-2.5 rounded-xl bg-[#f6efe4] border border-[#c97834]/40 text-[#241e19] text-xs flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-[#9c5924] shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {/* Email & Password Fields */}
            <div
              className="mt-4 lg:mt-[calc(22*var(--u))] space-y-3 lg:space-y-[calc(14*var(--u))] omni-enter-up"
              style={{ animationDelay: '0.32s' }}
            >
              <div>
                <label
                  htmlFor="unified-email"
                  className="block text-[#0a0908] mb-1.5"
                  style={{
                    fontWeight: 600,
                    fontSize: 'clamp(13px, calc(16 * var(--u)), 17.4px)',
                  }}
                >
                  Email
                </label>
                <input
                  id="unified-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSelectedAcctId(null);
                  }}
                  placeholder="Input your email"
                  className="w-full h-11 lg:h-[calc(52*var(--u))] px-3.5 rounded-[10px] bg-[#ffffff] border border-[#e2d8cc] text-sm text-[#090807] placeholder:text-[#8f8275] focus:outline-none focus:border-[#9c5924] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="unified-password"
                  className="block text-[#090807] mb-1.5"
                  style={{
                    fontWeight: 600,
                    fontSize: 'clamp(13px, calc(16 * var(--u)), 17.4px)',
                  }}
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="unified-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Input your password"
                    className="w-full h-11 lg:h-[calc(52*var(--u))] pl-3.5 pr-11 rounded-[10px] bg-[#ffffff] border border-[#e2d8cc] text-sm text-[#090807] placeholder:text-[#8f8275] focus:outline-none focus:border-[#9c5924] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#5c5046] hover:text-[#090807] transition-colors"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-[18px] h-[18px]"
                      aria-hidden="true"
                    >
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                      {showPassword && <line x1="4" y1="20" x2="20" y2="4" />}
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div
              className="mt-3.5 flex items-center justify-between gap-3 text-xs sm:text-[13px] omni-enter-up"
              style={{ animationDelay: '0.4s' }}
            >
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-[#5c5046] font-medium">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`w-[22px] h-[22px] rounded-[6px] border flex items-center justify-center transition-colors ${
                    rememberMe
                      ? 'bg-[#090807] border-[#090807] text-[#fae6ba]'
                      : 'bg-white border-[#e2d8cc] text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                onClick={() => setModalMode('forgot')}
                className="font-semibold text-[#9c5924] hover:text-[#c97834] transition-colors whitespace-nowrap"
              >
                Forgot Password?
              </button>
            </div>

            {/* Primary Login Button */}
            <div
              className="mt-5 lg:mt-[calc(24*var(--u))] omni-enter-up"
              style={{ animationDelay: '0.48s' }}
            >
              <button
                type="submit"
                className="w-full h-12 lg:h-[calc(54*var(--u))] rounded-full bg-[#090807] hover:bg-[#14110f] ring-1 ring-[#f6d48f]/40 text-[#fae6ba] hover:text-[#fff1d0] font-semibold text-sm lg:text-base transition-all duration-200 hover:shadow-[0_14px_32px_rgba(9,8,7,0.34)] active:translate-y-[1px]"
              >
                Login
              </button>
            </div>

            {/* Divider */}
            <div
              className="my-4 lg:my-[calc(18*var(--u))] flex items-center gap-3 text-xs text-[#8f8275] omni-enter-up"
              style={{ animationDelay: '0.54s' }}
            >
              <div className="h-px flex-1 bg-[#e2d8cc]" />
              <span>Or continue with:</span>
              <div className="h-px flex-1 bg-[#e2d8cc]" />
            </div>

            {/* Google Workspace Sign-In */}
            <div
              className="omni-enter-up"
              style={{ animationDelay: '0.6s' }}
            >
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full h-11 lg:h-[calc(50*var(--u))] rounded-full bg-[#ffffff] hover:bg-[#f6efe4] border border-[#e2d8cc] text-[#090807] font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors"
              >
                <GoogleBrandMark />
                <span>Continue with Google</span>
              </button>
            </div>

            {/* Compact Quick-Fill Role Matrix */}
            <div
              className="mt-4 pt-3.5 border-t border-[#e2d8cc]/80 omni-enter-up"
              style={{ animationDelay: '0.66s' }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-[#5c5046] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9c5924]" />
                  <span>Quick Fill Portal Accounts</span>
                </span>
                <span className="text-[11px] font-mono text-[#8f8275]">9 Role Scopes</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {PORTAL_ACCOUNTS.map((acct) => {
                  const selected = selectedAcctId === acct.id;
                  return (
                    <button
                      key={acct.id}
                      type="button"
                      onClick={() => {
                        setSelectedAcctId(acct.id);
                        setEmail(acct.email);
                        setPassword(acct.password);
                        setError(null);
                      }}
                      title={`${acct.title} (${acct.email})`}
                      className={`px-2 py-1.5 rounded-lg border text-left transition-all ${
                        selected
                          ? 'bg-[#14110f] border-[#c97834] text-[#fdfbf7] shadow-sm'
                          : 'bg-[#f6efe4]/75 hover:bg-[#f6efe4] border-[#e2d8cc] text-[#090807]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[10px] font-mono font-bold ${
                            selected ? 'text-[#f6d48f]' : 'text-[#9c5924]'
                          }`}
                        >
                          {acct.badge}
                        </span>
                      </div>
                      <div className="text-[10.5px] font-semibold truncate mt-0.5">
                        {acct.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div
              className="mt-4 text-center text-xs text-[#5c544d] omni-enter-up"
              style={{ animationDelay: '0.72s' }}
            >
              <span>Don&rsquo;t have a portal account? </span>
              <button
                type="button"
                onClick={() => setModalMode('access')}
                className="font-semibold text-[#c97834] hover:text-[#e86a38] transition-colors"
              >
                Request access here
              </button>
            </div>
          </form>
        </div>
      </aside>

      {/* Lightweight Modal for Forgot Password / Request Access */}
      {modalMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-helper-title"
          className="fixed inset-0 z-50 bg-[#0a0908]/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#ffffff] text-[#0a0908] border border-[#dfd7ce] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="login-helper-title" className="font-display text-lg font-bold text-[#0a0908]">
                {modalMode === 'forgot'
                  ? 'Reset Portal Password'
                  : 'Request Portal Access'}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="p-1.5 rounded-lg text-[#5c544d] hover:text-[#0a0908] hover:bg-[#f5efe6]"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#5c544d] leading-relaxed">
              {modalMode === 'forgot'
                ? 'Enter your ENIL organization email below to dispatch a password reset link, or use any quick-fill portal account on the sign-in card.'
                : 'Enter your work email so Super Administrator SA-00 can provision your zone or district portal access.'}
            </p>
            <form onSubmit={handleModalSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={requestEmail || email}
                onChange={(e) => setRequestEmail(e.target.value)}
                placeholder="name@enilsolar.org"
                className="w-full h-11 px-3.5 rounded-[10px] border border-[#dfd7ce] text-sm text-[#0a0908] placeholder:text-[#8b8178] focus:outline-none focus:border-[#0a0908]"
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2 rounded-full border border-[#dfd7ce] text-xs font-semibold text-[#5c544d] hover:bg-[#f5efe6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#0a0908] text-[#f6d48f] text-xs font-semibold hover:bg-[#000000]"
                >
                  {modalMode === 'forgot' ? 'Send Reset Link' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
