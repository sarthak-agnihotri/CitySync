import React from "react";
import { ShieldCheck, PhoneCall, Globe } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

import { INDIAN_OFFICIAL_LANGUAGES } from "../../i18n/indianLanguages";

export function GovernmentHeaderStrip() {
  const { language, setLanguage, fontScale, setFontScale, t } = useLanguage();
  const isOtherLanguage = language !== "en" && language !== "hi";

  return (
    <div className="gov-strip py-1 px-4 sm:px-6 lg:px-8 border-b">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-xs font-medium">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
          <span className="tracking-wide truncate">
            {t("gov.title")}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 text-neutral-200">
            <PhoneCall className="w-3 h-3 text-emerald-300" aria-hidden="true" />
            <span>{t("gov.controlRoom")}</span>
          </div>

          <div
            className="flex items-center gap-1 text-neutral-200 border-l border-emerald-700/50 pl-2 sm:pl-3"
            role="group"
            aria-label="Language selection"
          >
            <Globe className="w-3 h-3 text-emerald-300 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage("en")}
              aria-pressed={language === "en"}
              className={`cursor-pointer px-1 rounded transition-colors ${
                language === "en"
                  ? "font-bold text-white underline underline-offset-2"
                  : "text-neutral-300 hover:text-white"
              }`}
            >
              English
            </button>
            <span className="text-emerald-400/70">/</span>
            <button
              type="button"
              onClick={() => setLanguage("hi")}
              aria-pressed={language === "hi"}
              className={`cursor-pointer px-1 rounded transition-colors ${
                language === "hi"
                  ? "font-bold text-white underline underline-offset-2"
                  : "text-neutral-300 hover:text-white"
              }`}
            >
              हिन्दी
            </button>
            <select
              aria-label="Other Indian official languages"
              title="Select other official Indian language"
              value={isOtherLanguage ? language : ""}
              onChange={(e) => {
                if (e.target.value) setLanguage(e.target.value);
              }}
              className={`ml-1 cursor-pointer rounded px-1.5 py-0.5 text-[11px] leading-tight border transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-300 max-w-[115px] ${
                isOtherLanguage
                  ? "bg-emerald-800 text-white border-emerald-400/60 font-semibold"
                  : "bg-emerald-950/60 text-neutral-100 border-emerald-600/50 hover:border-emerald-400/60"
              }`}
            >
              <option value="" className="bg-emerald-950 text-neutral-200">
                {language === "hi" ? "अन्य भाषाएँ" : "Other Languages"}
              </option>
              {INDIAN_OFFICIAL_LANGUAGES.map((lang) => (
                <option
                  key={lang.code}
                  value={lang.code}
                  className="bg-emerald-950 text-white"
                >
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          <div
            className="flex items-center gap-0.5 text-neutral-200 border-l border-emerald-700/50 pl-2 sm:pl-3"
            role="group"
            aria-label="Font size controls"
          >
            {[
              { id: "sm", label: "A-", title: "Decrease font size" },
              { id: "md", label: "A", title: "Default font size" },
              { id: "lg", label: "A+", title: "Increase font size" }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFontScale(item.id)}
                aria-pressed={fontScale === item.id}
                title={item.title}
                className={`cursor-pointer px-1.5 py-0.5 rounded text-[11px] leading-none transition-colors ${
                  fontScale === item.id
                    ? "font-bold text-white bg-emerald-800/80 ring-1 ring-emerald-400/40"
                    : "text-neutral-300 hover:text-white hover:bg-emerald-800/40"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

