import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Calendar,
  MapPin,
  ArrowRight,
  Clock,
  ThumbsUp,
  Star,
  RotateCcw
} from "lucide-react";
import { GrievanceAPI } from "../api/client";
import { useCitizenAuth } from "../context/CitizenAuthContext";
import { useLanguage } from "../context/LanguageContext";

export function MyComplaintsPage() {
  const { user } = useCitizenAuth();
  const { t, isHindi } = useLanguage();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyComplaints = () => {
      GrievanceAPI.getMyGrievances()
        .then((data) => {
          setComplaints(data.grievances || []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    };

    fetchMyComplaints();

    const handleVisibleRefresh = () => {
      if (document.visibilityState === "visible") {
        fetchMyComplaints();
      }
    };
    window.addEventListener("focus", handleVisibleRefresh);
    document.addEventListener("visibilitychange", handleVisibleRefresh);
    return () => {
      window.removeEventListener("focus", handleVisibleRefresh);
      document.removeEventListener("visibilitychange", handleVisibleRefresh);
    };
  }, []);

  const getStatusLabel = (status) => {
    if (status === "resolved") return isHindi ? "समाधान पूर्ण" : "Resolved";
    if (status === "reopened") return isHindi ? "पुनः खोला गया" : "Reopened";
    if (status === "in_progress") return isHindi ? "कार्य प्रगति पर" : "In Progress";
    if (status === "assigned_to_dept" || status === "under_review") return isHindi ? "आवंटित" : "Assigned";
    return isHindi ? "पंजीकृत" : "Registered";
  };

  const getSlaBadge = (item) => {
    if (item.status === "resolved") {
      return (
        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {isHindi ? "समय पर पूर्ण" : "Resolved within SLA"}
        </span>
      );
    }
    const createdAtTime = new Date(item.createdAt).getTime();
    const slaHours = item.slaHours || 48;
    const deadlineTime = createdAtTime + slaHours * 60 * 60 * 1000;
    const diffHours = Math.round((deadlineTime - Date.now()) / (1000 * 60 * 60));

    if (diffHours < 0) {
      return (
        <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {isHindi ? `विलंबित (${Math.abs(diffHours)} घंटे)` : `Overdue (${Math.abs(diffHours)}h)`}
        </span>
      );
    }
    return (
      <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
        <Clock className="w-3 h-3" />
        {isHindi ? `शेष: ${diffHours} घंटे` : `${diffHours}h left`}
      </span>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-[var(--text-primary)]">
            {t("myComplaints.title")}
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {t("myComplaints.sub")} {user?.email}
          </p>
        </div>
        <Link
          to="/report"
          className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-xs text-center"
        >
          {t("myComplaints.reportAnother")}
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs text-[var(--text-muted)]">
          {t("myComplaints.loading")}
        </div>
      ) : complaints.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <FileText className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[var(--text-primary)]">{t("myComplaints.emptyTitle")}</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-sm mx-auto">
            {t("myComplaints.emptySub")}
          </p>
          <Link
            to="/report"
            className="inline-block mt-4 px-4 py-2 rounded-lg bg-emerald-700 text-white font-bold text-xs"
          >
            {t("myComplaints.emptyBtn")}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((item) => (
            <div
              key={item._id}
              className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-emerald-500/40 transition-colors"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-xs text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                    {item.ticketId}
                  </span>
                  <span
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                      item.status === "resolved"
                        ? "bg-teal-100 text-teal-800 dark:bg-teal-950/40 dark:text-teal-300"
                        : item.status === "reopened"
                        ? "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                        : item.status === "in_progress"
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                        : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {getStatusLabel(item.status)}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    • {item.assignedDepartment}
                    {item.assignedOfficerName
                      ? ` • ${isHindi ? "अधिकारी" : "Officer"}: ${item.assignedOfficerName}`
                      : ""}
                  </span>

                  {/* SLA Tracker */}
                  <span className="ml-auto md:ml-2">
                    {getSlaBadge(item)}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[var(--text-primary)]">{item.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{item.description}</p>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--text-muted)] pt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    {item.zone}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-400">
                    <ThumbsUp className="w-3 h-3 text-emerald-600" />
                    {item.upvotes || 0} {isHindi ? "समर्थन" : "Upvotes"}
                  </span>
                  {item.satisfactionRating && (
                    <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                      <Star className="w-3 h-3 fill-amber-400" />
                      {item.satisfactionRating}/5
                    </span>
                  )}
                </div>
              </div>

              <Link
                to={`/track?ticket=${encodeURIComponent(item.ticketId)}`}
                className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-secondary)] text-xs font-semibold text-[var(--text-primary)] flex items-center justify-center gap-1 shrink-0"
              >
                <span>{t("myComplaints.viewStatus")}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
