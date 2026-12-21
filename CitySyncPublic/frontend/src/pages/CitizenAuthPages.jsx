import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Landmark, Mail, Lock, ShieldCheck, Eye, EyeOff, X, KeyRound, CheckCircle2 } from "lucide-react";
import { useCitizenAuth } from "../context/CitizenAuthContext";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";
import { CitizenAuthAPI } from "../api/client";

const AUTH_SLIDES = [
  {
    src: "/city-1.jpg",
    altEn: "Smart City municipal skyline and public infrastructure",
    altHi: "स्मार्ट सिटी नागरिक पोर्टल शहरी दृश्य"
  },
  {
    src: "/city-2.jpg",
    altEn: "Damaged road pothole reported through Citizen Grievance Portal",
    altHi: "नागरिक शिकायत पोर्टल पर दर्ज सड़क गड्ढा समस्या"
  },
  {
    src: "/city-3.webp",
    altEn: "Road excavation and utility pipeline maintenance site",
    altHi: "सड़क खुदाई और उपयोगिता पाइपलाइन रखरखाव कार्य"
  },
  {
    src: "/city-4.avif",
    altEn: "Municipal urban road and civic infrastructure coordination",
    altHi: "शहरी सड़क एवं नागरिक बुनियादी ढांचा समन्वय"
  }
];

const SLIDE_TRACK = [...AUTH_SLIDES, AUTH_SLIDES[0]];

function CitizenAuthSplitShell({ children }) {
  const { t, isHindi } = useLanguage();
  const [slideIndex, setSlideIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return;
      setIsAnimating(true);
      setSlideIndex((prev) => (prev >= AUTH_SLIDES.length ? 1 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isAnimating) {
      let frame2;
      const frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
      return () => {
        cancelAnimationFrame(frame1);
        if (frame2) cancelAnimationFrame(frame2);
      };
    }
  }, [isAnimating]);

  const handleTransitionEnd = () => {
    if (slideIndex >= AUTH_SLIDES.length) {
      setIsAnimating(false);
      setSlideIndex(0);
    }
  };

  const activeDot = slideIndex % AUTH_SLIDES.length;

  return (
    <div className="w-full flex-1 grid grid-cols-1 lg:grid-cols-[3fr_2fr] min-h-[calc(100vh-96px)]">
      {/* Left 60%: Full-bleed City Showcase Image Slideshow (right-to-left every 3s) */}
      <div className="relative order-2 lg:order-1 min-h-[220px] sm:min-h-[280px] lg:min-h-full w-full overflow-hidden bg-emerald-950">
        <div
          onTransitionEnd={handleTransitionEnd}
          style={{ transform: `translateX(-${slideIndex * 100}%)` }}
          className={`absolute inset-0 flex h-full w-full ${
            isAnimating ? "transition-transform duration-700 ease-in-out" : ""
          }`}
        >
          {SLIDE_TRACK.map((slide, idx) => (
            <div key={`${slide.src}-${idx}`} className="relative w-full h-full shrink-0">
              <img
                src={slide.src}
                alt={isHindi ? slide.altHi : slide.altEn}
                className="w-full h-full object-cover object-center"
              />
            </div>
          ))}
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/35 to-emerald-950/15 pointer-events-none" />
        <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-8 lg:p-10 text-white pointer-events-none">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/85 border border-emerald-400/30 text-[11px] font-semibold mb-3 w-fit backdrop-blur-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>{t("hero.badge")}</span>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug max-w-lg">
                {t("hero.title")}{" "}
                <span className="block text-emerald-300 font-serif italic mt-0.5">
                  {t("hero.highlight")}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 mt-2 max-w-md line-clamp-2">
                {t("hero.subtitle")}
              </p>
            </div>

            <div className="flex items-center gap-1.5 pb-1 pointer-events-auto shrink-0">
              {AUTH_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => {
                    setIsAnimating(true);
                    setSlideIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    activeDot === idx
                      ? "w-6 bg-emerald-400"
                      : "w-2 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right 40%: Centered Login / Register Card */}
      <div className="order-1 lg:order-2 w-full flex items-center justify-center px-4 sm:px-6 py-6 bg-[var(--bg-page)]">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
}

export function CitizenLoginPage() {
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/my-complaints";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStep, setForgotStep] = useState(1); // 1: Enter email, 2: Enter OTP & New Password
  const [receivedOtp, setReceivedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [resetNewPass, setResetNewPass] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const { login } = useCitizenAuth();
  const { addToast } = useToast();
  const { t, isHindi } = useLanguage();
  const navigate = useNavigate();

  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    try {
      const res = await CitizenAuthAPI.forgotPassword(forgotEmail);
      setReceivedOtp(res.otp || "");
      setForgotStep(2);
      addToast(
        isHindi
          ? `सत्यापन कोड उत्पन्न: ${res.otp}`
          : `Verification code generated: ${res.otp}`,
        "info"
      );
    } catch (err) {
      addToast(err.message || (isHindi ? "अनुरोध विफल रहा" : "Failed to generate reset code"), "error");
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    try {
      await CitizenAuthAPI.resetPassword({
        email: forgotEmail,
        otp: enteredOtp,
        newPassword: resetNewPass
      });
      addToast(isHindi ? "पासवर्ड रीसेट हो गया! अब आप साइन इन कर सकते हैं।" : "Password reset! You can now sign in.", "success");
      setShowForgotModal(false);
      setForgotStep(1);
      setPassword(resetNewPass);
      setEmail(forgotEmail);
    } catch (err) {
      addToast(err.message || (isHindi ? "रीसेट विफल रहा" : "Reset failed"), "error");
    } finally {
      setResetLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      addToast("Welcome back!", "success");
      navigate(redirectPath);
    } catch (err) {
      addToast(err.message || "Invalid credentials", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CitizenAuthSplitShell>
      <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold mx-auto mb-3 shadow-sm">
            <Landmark className="w-6 h-6 text-emerald-200" />
          </div>
          <h1 className="text-xl font-black text-[var(--text-primary)]">{t("citizenAuth.loginTitle")}</h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {t("citizenAuth.loginSub")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
              {t("citizenAuth.email")}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="email"
                required
                placeholder={t("citizenAuth.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {t("citizenAuth.password")}
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotStep(1);
                  setShowForgotModal(true);
                }}
                className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                {isHindi ? "पासवर्ड भूल गए?" : "Forgot Password?"}
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder={t("citizenAuth.passwordPlaceholder")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-[var(--text-primary)] transition-colors cursor-pointer p-0.5"
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-xs transition-colors cursor-pointer shadow-sm mt-2"
          >
            {loading ? t("citizenAuth.signingIn") : t("citizenAuth.signInBtn")}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] text-center text-xs text-[var(--text-secondary)]">
          {t("citizenAuth.noAccount")}{" "}
          <Link
            to={redirectPath !== "/my-complaints" ? `/register?redirect=${encodeURIComponent(redirectPath)}` : "/register"}
            className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            {t("citizenAuth.registerHere")}
          </Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <KeyRound className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {isHindi ? "पासवर्ड पुनर्प्राप्ति (रीसेट)" : "Citizen Password Recovery"}
              </h3>
            </div>

            {forgotStep === 1 ? (
              <form onSubmit={handleForgotRequest} className="space-y-3">
                <p className="text-xs text-[var(--text-muted)]">
                  {isHindi
                    ? "अपना पंजीकृत ईमेल दर्ज करें। सत्यापन के लिए एक 6-अंकों का ओटीपी कोड जनरेट होगा।"
                    : "Enter your registered citizen email. A 6-digit verification code will be generated."}
                </p>
                <input
                  type="email"
                  required
                  placeholder="e.g. citizen@gmail.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full btn btn-primary text-xs py-2"
                >
                  {resetLoading ? "Processing..." : isHindi ? "सत्यापन कोड प्राप्त करें" : "Generate Reset Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetSubmit} className="space-y-3">
                <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs">
                  <span>{isHindi ? "सत्यापन कोड:" : "Your Reset OTP Code:"} </span>
                  <strong className="font-mono text-sm tracking-wider font-bold">{receivedOtp}</strong>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">
                    {isHindi ? "6-अंकों का ओटीपी कोड दर्ज करें" : "Enter 6-Digit Code"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 123456"
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] font-mono text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">
                    {isHindi ? "नया पासवर्ड (न्यूनतम 6 अक्षर)" : "New Password (Min 6 chars)"}
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full btn btn-primary text-xs py-2"
                  >
                    {resetLoading ? "Resetting..." : isHindi ? "पासवर्ड अपडेट करें" : "Set New Password"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="btn btn-secondary text-xs py-2 px-3"
                  >
                    {isHindi ? "पीछे" : "Back"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </CitizenAuthSplitShell>
  );
}

export function CitizenRegisterPage() {
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/report";
  const isFromReport = redirectPath.includes("/report");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: ""
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useCitizenAuth();
  const { addToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== confirmPassword) {
      addToast(t("citizenAuth.passwordMismatch") || "Passwords do not match", "error");
      return;
    }
    if (formData.password.length < 6) {
      addToast("Password must be at least 6 characters long", "error");
      return;
    }
    setLoading(true);
    try {
      await register(formData);
      addToast("Account created successfully! You can now file your complaint.", "success");
      navigate(redirectPath);
    } catch (err) {
      addToast(err.message || "Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CitizenAuthSplitShell>
      {isFromReport && (
        <div className="mb-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2.5 shadow-xs">
          <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            <strong>{t("citizenAuth.regRequiredTitle")}:</strong> {t("citizenAuth.regRequiredSub")}
          </span>
        </div>
      )}

      <div className="p-6 sm:p-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xl">
        <div className="text-center mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold mx-auto mb-2.5 shadow-sm">
            <Landmark className="w-5 h-5 text-emerald-200" />
          </div>
          <h1 className="text-xl font-black text-[var(--text-primary)]">{t("citizenAuth.regTitle")}</h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {t("citizenAuth.regSub")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
              {t("citizenAuth.fullName")}
            </label>
            <input
              type="text"
              required
              placeholder={t("citizenAuth.namePlaceholder")}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
              {t("citizenAuth.email")}
            </label>
            <input
              type="email"
              required
              placeholder={t("citizenAuth.emailPlaceholder")}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                {t("citizenAuth.phone")}
              </label>
              <input
                type="tel"
                placeholder={t("citizenAuth.phonePlaceholder")}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                {t("citizenAuth.address")}
              </label>
              <input
                type="text"
                placeholder={t("citizenAuth.addressPlaceholder")}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
              {t("citizenAuth.password")}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder={t("citizenAuth.passwordPlaceholder")}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-3 pr-10 py-2 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-2 text-slate-400 hover:text-[var(--text-primary)] transition-colors cursor-pointer p-0.5"
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
              {t("citizenAuth.confirmPassword")}
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                placeholder={t("citizenAuth.confirmPasswordPlaceholder")}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-3 pr-10 py-2 rounded-lg border border-[var(--border-subtle)] bg-transparent text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-2 text-slate-400 hover:text-[var(--text-primary)] transition-colors cursor-pointer p-0.5"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-xs transition-colors cursor-pointer shadow-sm mt-3"
          >
            {loading ? t("citizenAuth.creating") : t("citizenAuth.createBtn")}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] text-center text-xs text-[var(--text-secondary)]">
          {t("citizenAuth.alreadyHave")}{" "}
          <Link
            to={redirectPath !== "/report" ? `/login?redirect=${encodeURIComponent(redirectPath)}` : "/login?redirect=/report"}
            className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            {t("citizenAuth.signInHere")}
          </Link>
        </div>
      </div>
    </CitizenAuthSplitShell>
  );
}
