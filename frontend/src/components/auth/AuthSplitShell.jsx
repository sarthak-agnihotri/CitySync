import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { ThemeToggle } from "../common/ThemeToggle";
import { LanguageToggle } from "../common/LanguageToggle";

const AUTH_SLIDES = [
  {
    src: "/city-1.jpg",
    altEn: "Smart City municipal skyline and public infrastructure",
    altHi: "स्मार्ट सिटी नगर निगम परिदृश्य एवं बुनियादी ढांचा"
  },
  {
    src: "/city-2.jpg",
    altEn: "Road maintenance and municipal corridor inspection",
    altHi: "सड़क रखरखाव और नगर निगम कॉरिडोर निरीक्षण"
  },
  {
    src: "/city-3.webp",
    altEn: "Coordinated underground utility pipeline works",
    altHi: "समन्वित भूमिगत उपयोगिता पाइपलाइन कार्य"
  },
  {
    src: "/city-4.avif",
    altEn: "Urban transport corridors and municipal operations",
    altHi: "शहरी परिवहन कॉरिडोर और नगर निगम संचालन"
  }
];

const SLIDE_TRACK = [...AUTH_SLIDES, AUTH_SLIDES[0]];

/**
 * Full-width 60/40 split authentication layout with a 4-second right-to-left city slideshow on the left.
 */
export function AuthSplitShell({ children }) {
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
    <div className="w-full min-h-screen grid grid-cols-1 lg:grid-cols-[3fr_2fr] bg-[var(--bg-page)]">
      {/* Left 60%: Full-bleed City Slideshow (right-to-left every 4s) */}
      <div className="relative order-2 lg:order-1 min-h-[240px] sm:min-h-[300px] lg:min-h-screen w-full overflow-hidden bg-emerald-950">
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
                {t("hero.titleLine1")}{" "}
                <span className="block text-emerald-300 font-serif italic mt-0.5">
                  {t("hero.titleLine2")}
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

      {/* Right 40%: Top Bar + Centered Officer Auth Card */}
      <div className="order-1 lg:order-2 w-full flex flex-col justify-between px-4 sm:px-6 py-4 bg-[var(--bg-page)]">
        <div className="flex items-center justify-between gap-2 w-full">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary transition-colors py-1.5 px-3 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <ArrowLeft size={14} />
            <span>{t("auth.returnPublic")}</span>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle compact />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center py-4">
          {children}
        </div>
      </div>
    </div>
  );
}
