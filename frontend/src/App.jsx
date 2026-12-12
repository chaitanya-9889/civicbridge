import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  EyeOff,
  FileCheck2,
  Globe,
  Lock,
  MapPin,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  UserCheck,
  Users,
  Wrench,
  XCircle,
} from "lucide-react";
import api from "./services/api";

const FALLBACK_ZONES = [
  "Central Avenue",
  "North Residential",
  "South Residential",
  "East Market Zone",
  "West Civic Sector",
];

const LIFECYCLE_CORE_STAGES = [
  {
    name: "Submitted",
    detail: "Geofenced pin + Pillow EXIF-stripped before-photo intake",
  },
  {
    name: "Verified",
    detail: "Category validated & English AI / fallback SLA assigned",
  },
  {
    name: "Assigned",
    detail: "Routed to owning municipal department & field officer",
  },
  {
    name: "In Progress",
    detail: "Active field remediation with live query-time SLA tracking",
  },
  {
    name: "Resolved",
    detail: "Mandatory after-photo closure + 7-day citizen confirm window",
  },
];

const ROLE_WORKSPACES = [
  {
    role: "Citizen",
    badge: "Registry-Verified 18+",
    icon: Users,
    accent: "text-sky-700 bg-sky-50 border-sky-200",
    summary:
      "Claim an account by verifying household details against the official registry, file public or private utility tickets, upvote nearby public reports (+1), and confirm repairs within 7 days.",
    highlights: [
      "Normalized house code, DOB (>= 18), and 10-digit phone claim",
      "Dual-track reporting: public map or private household utilities",
      "Up to 2 automatic reopens before Admin adjudication",
    ],
  },
  {
    role: "Officer",
    badge: "Department Field Queue",
    icon: Wrench,
    accent: "text-amber-700 bg-amber-50 border-amber-200",
    summary:
      "Manage department-assigned public and household tickets, respond to silent 50m multi-household Street Outage Alerts, and close jobs with mandatory Before/After photo verification.",
    highlights: [
      "Department-scoped ticket queue & Street Outage Cluster alerts",
      "Mandatory after-photo upload stored securely in Neon BYTEA",
      "Soft 50m GPS mismatch warning flag (never blocks valid field fixes)",
    ],
  },
  {
    role: "Admin",
    badge: "Governance & Analytics",
    icon: ShieldCheck,
    accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
    summary:
      "Configure dynamic issue categories and SLA hours, oversee officer rosters and account lockout logs, adjudicate repeatedly reopened tickets, and monitor locality-wide SLA performance.",
    highlights: [
      "Dynamic category & SLA rules preventing cross-scope merges",
      "Audit oversight across account_logs and >2 reopen escalations",
      "Zone hotspot & SLA compliance dashboards powered by Recharts",
    ],
  },
];

function getStatusPresentation(status) {
  if (status === "connected") {
    return {
      label: "API & Neon DB Connected",
      badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
      dotClass: "bg-emerald-500",
    };
  }
  if (status === "degraded") {
    return {
      label: "API Up · Database Unreachable",
      badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
      dotClass: "bg-amber-500",
    };
  }
  if (status === "checking") {
    return {
      label: "Checking Backend & Neon DB...",
      badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
      dotClass: "bg-slate-400 animate-pulse",
    };
  }
  return {
    label: "Backend API Offline (Preview Mode)",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-800",
    dotClass: "bg-rose-500",
  };
}

async function loadBootstrapSnapshot() {
  const [healthResult, localityResult] = await Promise.allSettled([
    api.get("/health"),
    api.get("/locality"),
  ]);

  let nextStatus = "offline";
  if (healthResult.status === "fulfilled") {
    const dbState = healthResult.value?.data?.database;
    nextStatus = dbState === "connected" ? "connected" : "degraded";
  } else if (healthResult.reason?.response?.status === 503) {
    nextStatus = "degraded";
  }

  const nextLocality =
    localityResult.status === "fulfilled" && localityResult.value?.data
      ? localityResult.value.data
      : null;

  return { nextStatus, nextLocality };
}

export default function App() {
  const [systemStatus, setSystemStatus] = useState("checking");
  const [locality, setLocality] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const { nextStatus, nextLocality } = await loadBootstrapSnapshot();
      setSystemStatus(nextStatus);
      setLocality(nextLocality);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    loadBootstrapSnapshot().then(({ nextStatus, nextLocality }) => {
      if (!cancelled) {
        setSystemStatus(nextStatus);
        setLocality(nextLocality);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const statusMeta = getStatusPresentation(systemStatus);
  const localityName = locality?.name || "Pilot Locality - Sector 1";
  const zones = locality?.zones?.length ? locality.zones : FALLBACK_ZONES;
  const isLiveLocality = Boolean(locality);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                CivicBridge
              </h1>
              <p className="text-xs text-slate-500">
                Single-Locality Civic Complaint &amp; SLA Governance Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusMeta.badgeClass}`}
            >
              <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} />
              <Activity className="h-3.5 w-3.5" />
              <span>{statusMeta.label}</span>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Pilot Locality Banner */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-200">
                <MapPin className="h-3.5 w-3.5" />
                <span>
                  {isLiveLocality
                    ? "Active Pilot Locality (Live API Geofence)"
                    : "Pilot Locality Preview (Offline Fallback)"}
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {localityName}
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Bounded ~2 km &times; 2 km municipal pilot configured for
                city-agnostic OpenStreetMap navigation, strict pin geofencing,
                and dual-track civic service accountability.
              </p>
            </div>

            {locality?.bounds && (
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-xs text-slate-200 backdrop-blur-sm">
                <p className="mb-1 font-semibold text-white">
                  Configured Geofence Bounds
                </p>
                <p className="font-mono">
                  Lat: {locality.bounds.min_lat} to {locality.bounds.max_lat}
                </p>
                <p className="font-mono">
                  Lng: {locality.bounds.min_lng} to {locality.bounds.max_lng}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-white/15 pt-5">
            <p className="mb-3 text-xs font-semibold tracking-wider text-slate-300 uppercase">
              5 Generic Pilot Sub-Zones
            </p>
            <div className="flex flex-wrap gap-2">
              {zones.map((zone) => (
                <span
                  key={zone}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                  {zone}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Dual-Scope Capability Cards */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Dual-Scope Issue Intake &amp; Privacy Architecture
            </h2>
            <p className="text-sm text-slate-600">
              Unified complaint infrastructure separating community-visible
              infrastructure from private household utility failures.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Public Civic Issues */}
            <article className="flex flex-col justify-between rounded-2xl border border-sky-200 bg-white p-6 shadow-sm">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                      <Globe className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold tracking-wide text-sky-700 uppercase">
                        PUBLIC Scope
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">
                        Public Civic Issues
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    +1 Upvoting
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-slate-600">
                  Street-level infrastructure issues such as potholes, open
                  manholes, faulty streetlights, street drainage blockages, and
                  sanitation hazards appear on an anonymized locality map and
                  community feed with zero citizen PII.
                </p>

                <ul className="space-y-2 text-sm text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <span>
                      30&ndash;50m proactive &ldquo;+1&rdquo; duplicate detection
                      and optional parent ticket linkage
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <span>
                      Automatic backend phone-number redaction on all public
                      descriptions
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <span>
                      Leaflet OpenStreetMap feed locked to configured pilot
                      boundaries
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <span className="rounded-md bg-slate-100 px-2.5 py-1">
                  Open Manhole
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1">
                  Pothole
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1">
                  Streetlight
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1">
                  Street Drainage
                </span>
              </div>
            </article>

            {/* Private Household Utilities */}
            <article className="flex flex-col justify-between rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                      <Lock className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold tracking-wide text-indigo-700 uppercase">
                        HOUSEHOLD Scope
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">
                        Private Household Utilities
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-800">
                    <EyeOff className="h-3.5 w-3.5" />
                    100% Private
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-slate-600">
                  Premises-level utility tickets are strictly isolated per filer
                  and visible only to the submitting resident, the assigned
                  Department Officer, and Admin&mdash;never exposed on public
                  maps or feeds.
                </p>

                <ul className="space-y-2 text-sm text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>
                      Strict per-filer ticket separation linked to verified
                      household utility records
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      Silent 50m outage escalation: 3+ open household reports of
                      the same utility trigger an Officer/Admin Street Outage
                      Alert
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>
                      Zero cross-category merging between distinct services
                      (e.g., sewer vs. drainage)
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <span className="rounded-md bg-slate-100 px-2.5 py-1">
                  House Tap / Water
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1">
                  Domestic Sewer
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1">
                  Doorstep Waste
                </span>
              </div>
            </article>
          </div>
        </section>

        {/* 3 Role Workspaces */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Role-Based Operational Workspaces
            </h2>
            <p className="text-sm text-slate-600">
              End-to-end accountability powered by PyJWT role enforcement and
              bcrypt-secured registry verification.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {ROLE_WORKSPACES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.role}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900">
                        {item.role} Workspace
                      </h3>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      {item.badge}
                    </span>
                  </div>
                  <p className="mb-4 text-sm leading-relaxed text-slate-600">
                    {item.summary}
                  </p>
                  <ul className="space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                    {item.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5+2 Complaint Lifecycle & Before/After Verification */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                5+2 Complaint Lifecycle &amp; Before/After Photo Verification
              </h2>
              <p className="text-sm text-slate-600">
                Every transition is audit-logged, dynamically SLA-evaluated, and
                protected by EXIF-stripped Neon BYTEA evidence.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <Camera className="h-3.5 w-3.5" />
              <span>Pillow EXIF-Stripped &lt; 150 KB</span>
            </div>
          </div>

          {/* 5 Core Lifecycle Stages */}
          <div className="grid gap-3 md:grid-cols-5">
            {LIFECYCLE_CORE_STAGES.map((stage, index) => (
              <div
                key={stage.name}
                className="relative flex flex-col rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  {index < LIFECYCLE_CORE_STAGES.length - 1 && (
                    <ArrowRight className="hidden h-4 w-4 text-slate-400 md:block" />
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {stage.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>

          {/* 2 Audited Branch States + Media/AI Guarantees */}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/70 p-4">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <h4 className="text-sm font-bold text-rose-950">
                  Audited Branch 1: Rejected
                </h4>
                <p className="mt-0.5 text-xs leading-relaxed text-rose-900">
                  Invalid, out-of-scope, or duplicate submissions require
                  mandatory officer/admin rejection notes preserved in the
                  complaint audit trail.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <h4 className="text-sm font-bold text-amber-950">
                  Audited Branch 2: Reopened (Max 2 Auto-Reopens)
                </h4>
                <p className="mt-0.5 text-xs leading-relaxed text-amber-900">
                  Citizens can reject incomplete repairs within a 7-day
                  confirmation window (capped at 2 automatic reopens before
                  escalating to Admin adjudication).
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <div className="flex items-start gap-2.5 text-xs text-slate-600">
              <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <span>
                <strong className="text-slate-900">
                  RBAC BYTEA Media Streaming:
                </strong>{" "}
                Before/After photos live inside Neon PostgreSQL and stream only
                via authorized{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">
                  GET /media/&#123;media_id&#125;
                </code>
                .
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-600">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <span>
                <strong className="text-slate-900">
                  Bounded Gemini Urgency Scaling:
                </strong>{" "}
                Applies 100% / 60% / 35% multipliers (12-hour floor) with
                automatic deterministic Python fallback.
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-600">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong className="text-slate-900">
                  Dynamic Query-Time SLA:
                </strong>{" "}
                Breach states evaluate live against{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">
                  sla_deadline
                </code>{" "}
                so free-tier sleep never skips overdue alerts.
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
