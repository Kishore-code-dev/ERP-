import React, { useState } from 'react';
import { AlertCircle, Check, ChevronDown, Eye, EyeOff, KeyRound } from 'lucide-react';
import { PORTAL_ACCOUNTS, PortalUserAccount, authenticatePortalUser } from './portalAuth';

export const HERO_PLATE_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e781b542-a83d-4cf2-a66a-44085485865d.jpg';
export const HERO_VIDEO_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/197f7e27-faac-4bdc-916c-615ac962bf86.mp4';

const PITCH_SLIDES = [
  {
    line1: 'Govern Smarter. Scale Faster.',
    line2: 'Operate Anywhere.',
    sub: 'From field installation teams to executive dashboards, our unified solar operations suite lets every role work seamlessly across devices.',
  },
  {
    line1: 'Live Telemetry. Zero Gaps.',
    line2: 'Total Accountability.',
    sub: 'Track 9,500 schools, regional finances, multi-warehouse inventory, and government sign-offs inside one role-locked platform.',
  },
  {
    line1: 'One Workspace. Every Division.',
    line2: 'Built For Enterprise.',
    sub: 'Real-time commissioning verification, duplicate-bill protection, and immutable audit trails synchronized across all portals.',
  },
];

export const WaveLogoMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <span
    className={`inline-flex items-center justify-center rounded-xl bg-[#0e0c0a] border border-[#f6d48f]/35 shadow-[0_6px_18px_rgba(0,0,0,0.45)] shrink-0 ${className}`}
  >
    <svg viewBox="0 0 36 36" className="w-[68%] h-[68%]" aria-hidden="true">
      <defs>
        <linearGradient id="omniGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff5dc" />
          <stop offset="52%" stopColor="#f6d48f" />
          <stop offset="100%" stopColor="#e39a4b" />
        </linearGradient>
      </defs>
      <path
        d="M6 12.5 C10 8.5, 14 16.5, 18 12.5 C22 8.5, 26 16.5, 30 12.5"
        fill="none"
        stroke="url(#omniGoldGrad)"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      <path
        d="M6 19 C10 15, 14 23, 18 19 C22 15, 26 23, 30 19"
        fill="none"
        stroke="url(#omniGoldGrad)"
        strokeWidth="3.1"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path
        d="M6 25.5 C10 21.5, 14 29.5, 18 25.5 C22 21.5, 26 29.5, 30 25.5"
        fill="none"
        stroke="url(#omniGoldGrad)"
        strokeWidth="3.1"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  </span>
);

interface Props {
  onAuthenticated: (user: PortalUserAccount) => void;
}

export const UnifiedLoginGate: React.FC<Props> = ({ onAuthenticated }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [quickFillOpen, setQuickFillOpen] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);

  const slide = PITCH_SLIDES[activeSlide];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = authenticatePortalUser(email, password);
    if (!res.ok || !res.user) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    setError(null);
    onAuthenticated(res.user);
  };

  const handleQuickFill = (acct: PortalUserAccount) => {
    setEmail(acct.email);
    setPassword(acct.password);
    setError(null);
    setQuickFillOpen(false);
  };

  return (
    <div className="omni-login-stage relative min-h-[100dvh] w-full overflow-x-clip bg-[#090807] flex flex-col lg:flex-row">
      {/* Full-Bleed Sunset Skyscraper Plate + Looping Motion Video */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url("${HERO_PLATE_URL}")` }}
      />
      <video
        aria-hidden="true"
        className={`omni-login-video fixed inset-0 z-0 w-full h-full object-cover transition-opacity duration-[800ms] ease-out pointer-events-none ${
          videoReady ? 'opacity-100' : 'opacity-0'
        }`}
        src={HERO_VIDEO_URL}
        autoPlay
        loop
        muted
        playsInline
        onLoadedData={() => setVideoReady(true)}
      />

      {/* Soft Architectural Readability Washes */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: [
            'linear-gradient(90deg, rgba(10,8,6,0.52) 0%, rgba(10,8,6,0.18) 28%, rgba(10,8,6,0) 58%)',
            'linear-gradient(180deg, rgba(10,8,6,0.46) 0%, rgba(10,8,6,0) 24%)',
            'linear-gradient(0deg, rgba(20,10,0,0.56) 0%, rgba(20,10,0,0.22) 34%, rgba(20,10,0,0) 64%)',
          ].join(', '),
        }}
      />

      {/* Left Hero Column */}
      <section className="relative z-10 flex-1 flex flex-col justify-between px-5 sm:px-8 lg:px-14 pt-6 sm:pt-9 lg:pt-12 pb-6 sm:pb-9 lg:pb-14 text-white min-w-0">
        {/* Top Brand Bar */}
        <div
          className="omni-enter-up flex items-center justify-between gap-4"
          style={{ animationDelay: '0.06s' }}
        >
          <div className="flex items-center gap-3">
            <WaveLogoMark className="w-10 h-10 sm:w-11 sm:h-11" />
            <span className="font-display font-bold text-2xl sm:text-[28px] tracking-[-0.03em] text-white">
              OmniCenter
            </span>
          </div>
          <button
            type="button"
            onClick={() => setQuickFillOpen((v) => !v)}
            className="text-xs sm:text-sm font-medium text-[#f6d48f] hover:text-[#fff1d0] transition-colors flex items-center gap-1.5"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Role Directory</span>
          </button>
        </div>

        {/* Bottom-Left Cinematic Pitch */}
        <div className="mt-8 sm:mt-12 lg:mt-0 max-w-2xl">
          <h1 className="font-display font-semibold text-[28px] sm:text-[42px] lg:text-[52px] xl:text-[58px] leading-[1.12] tracking-[-0.03em] text-white">
            <span className="block overflow-hidden">
              <span className="omni-enter-clip" style={{ animationDelay: '0.18s' }}>
                {slide.line1}
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="omni-enter-clip text-[#fff1d0]" style={{ animationDelay: '0.30s' }}>
                {slide.line2}
              </span>
            </span>
          </h1>

          <p
            className="omni-enter-up mt-3 sm:mt-4 text-sm sm:text-base lg:text-[18px] leading-relaxed text-white/88 max-w-xl hidden sm:block"
            style={{ animationDelay: '0.42s' }}
          >
            {slide.sub}
          </p>

          {/* Interactive Amber Slider Dots */}
          <div
            className="omni-enter-up mt-5 sm:mt-7 flex items-center gap-2.5"
            style={{ animationDelay: '0.52s' }}
            role="tablist"
            aria-label="Platform highlights"
          >
            {PITCH_SLIDES.map((s, idx) => {
              const active = idx === activeSlide;
              return (
                <button
                  key={s.line1}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    active
                      ? 'w-9 bg-gradient-to-r from-[#fff1d0] via-[#f6d48f] to-[#e39a4b] shadow-[0_0_12px_rgba(246,212,143,0.6)]'
                      : 'w-2.5 bg-white/55 hover:bg-white/85'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Right Spatial Liquid-Glass Sign-In Panel */}
      <aside className="relative z-10 w-full lg:w-[480px] xl:w-[540px] shrink-0 p-4 sm:p-6 lg:py-5 lg:pr-5 lg:pl-0 flex items-stretch">
        <div className="omni-enter-card w-full rounded-[24px] lg:rounded-[28px] lg-glass p-6 sm:p-8 lg:px-10 lg:py-9 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto space-y-5">
            <div className="omni-enter-up" style={{ animationDelay: '0.2s' }}>
              <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-[34px] tracking-[-0.03em] text-white">
                Welcome Back!
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-white/75">
                Sign in to access your role-scoped ENIL solar operations workspace.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-2xl bg-[#e86a38]/18 border border-[#e86a38]/45 text-[#f6c4ae] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#e86a38]" />
                <span>{error}</span>
              </div>
            )}

            {forgotNotice && (
              <div className="p-3 rounded-2xl bg-white/10 border border-[#f6d48f]/35 text-[#fff1d0] text-xs">
                Password resets are managed by your Super Administrator under User Management.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="omni-enter-up" style={{ animationDelay: '0.28s' }}>
                <label
                  htmlFor="unified-email"
                  className="block text-xs sm:text-[13px] font-semibold text-white/90 mb-1.5"
                >
                  Email
                </label>
                <input
                  id="unified-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Input your email"
                  className="w-full h-12 px-4 rounded-xl bg-[#0e0c0a]/75 border border-white/20 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#f6d48f] transition-colors"
                />
              </div>

              <div className="omni-enter-up" style={{ animationDelay: '0.36s' }}>
                <label
                  htmlFor="unified-password"
                  className="block text-xs sm:text-[13px] font-semibold text-white/90 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="unified-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Input your password"
                    className="w-full h-12 pl-4 pr-11 rounded-xl bg-[#0e0c0a]/75 border border-white/20 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#f6d48f] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-white/65 hover:text-[#f6d48f] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div
                className="omni-enter-up flex items-center justify-between text-xs pt-0.5"
                style={{ animationDelay: '0.42s' }}
              >
                <button
                  type="button"
                  onClick={() => setRememberMe((v) => !v)}
                  className="flex items-center gap-2 text-white/85 hover:text-white"
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                      rememberMe
                        ? 'bg-[#0e0c0a] border-[#f6d48f] text-[#f6d48f]'
                        : 'bg-white/10 border-white/25 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>Remember Me</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForgotNotice((v) => !v)}
                  className="font-semibold text-[#f6d48f] hover:text-[#fff1d0] transition-colors"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="omni-enter-up w-full h-12 rounded-full bg-[#12100e] hover:bg-black text-[#f6d48f] font-bold text-sm tracking-wide border border-[#f6d48f]/45 shadow-[0_12px_28px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_32px_rgba(246,212,143,0.22)] transition-all"
                style={{ animationDelay: '0.48s' }}
              >
                Login
              </button>
            </form>

            {/* Quick-Fill Portal Accounts Drawer */}
            <div className="omni-enter-up pt-1" style={{ animationDelay: '0.56s' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="h-px flex-1 bg-white/16" />
                <span className="text-[11px] text-white/65 font-medium">Quick-fill portal account</span>
                <div className="h-px flex-1 bg-white/16" />
              </div>

              <button
                type="button"
                onClick={() => setQuickFillOpen((v) => !v)}
                aria-expanded={quickFillOpen}
                className="w-full h-11 px-4 rounded-full lg-tile flex items-center justify-between text-xs font-semibold text-white/90 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <KeyRound className="w-3.5 h-3.5 text-[#f6d48f]" />
                  <span>Select Role Account ({PORTAL_ACCOUNTS.length})</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-white/70 transition-transform ${
                    quickFillOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {quickFillOpen && (
                <div className="mt-2.5 max-h-56 overflow-y-auto rounded-2xl lg-tile p-1.5 space-y-1">
                  {PORTAL_ACCOUNTS.map((acct) => (
                    <button
                      key={acct.id}
                      type="button"
                      onClick={() => handleQuickFill(acct)}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/12 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{acct.title}</div>
                        <div className="text-[10.5px] font-mono text-white/65 truncate">{acct.email}</div>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#f6d48f]/15 text-[#f6d48f] border border-[#f6d48f]/35 shrink-0">
                        {acct.badge}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <p className="omni-enter-up text-[11px] text-white/60 text-center pt-1" style={{ animationDelay: '0.62s' }}>
              Role-locked access · Scoped notifications · Immutable audit trail
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
};
