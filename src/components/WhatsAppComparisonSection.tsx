"use client";

import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  MessageCircle,
  Pill,
  Play,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

interface WhatsAppComparisonSectionProps {
  onLaunchDemoExample: () => void;
}

const COMPARISON_ROWS = [
  {
    whatsapp: "Stores messages chronologically",
    saathcare: "Organizes updates by care need",
  },
  {
    whatsapp: "Important messages get buried",
    saathcare: "Important needs become visible tasks",
  },
  {
    whatsapp: "Someone must manually understand every message",
    saathcare:
      "Automatically detects medicines, appointments, household needs, and urgent phrases",
  },
  {
    whatsapp: '"Someone should buy medicine" has no owner',
    saathcare: "Task is assigned to a specific family member",
  },
  {
    whatsapp: "No structured completion tracking",
    saathcare: "Tasks have open, assigned, and completed states",
  },
  {
    whatsapp: "No care overview",
    saathcare: "Dashboard shows pending, completed, and urgent items",
  },
  {
    whatsapp: "Family must search old chats",
    saathcare: "Check-ins and tasks remain linked in a care history",
  },
];

const WHATSAPP_INTEGRATION_FLOW = [
  { step: "1", label: "Parent sends WhatsApp message" },
  { step: "2", label: "SaathCare processes the update" },
  { step: "3", label: "Care tasks appear on dashboard" },
  { step: "4", label: "Assigned relatives receive reminders" },
  { step: "5", label: "Completion update returns to family" },
];

export function WhatsAppComparisonSection({
  onLaunchDemoExample,
}: WhatsAppComparisonSectionProps) {
  return (
    <div className="space-y-6">
      {/* Hero Positioning Banner */}
      <section className="overflow-hidden rounded-2xl border border-teal-900/15 bg-gradient-to-br from-[#0F3D3E] via-[#124B4D] to-[#0B2E2F] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-200 ring-1 ring-teal-300/25">
              <Sparkles className="h-3.5 w-3.5" />
              Core Differentiator
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight sm:text-3xl">
              WhatsApp tells the family what happened.{" "}
              <span className="text-teal-300">
                SaathCare makes sure someone handles it.
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-teal-100/85">
              SaathCare does not try to replace WhatsApp — it converts scattered
              family communication into structured, accountable care action so
              important needs never disappear inside busy group chats.
            </p>
          </div>
          <button
            type="button"
            onClick={onLaunchDemoExample}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-bold text-teal-950 shadow-lg transition hover:bg-teal-300 active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Run Concrete Example in Live App</span>
          </button>
        </div>
      </section>

      {/* Visual Simulation: WhatsApp Chat vs SaathCare Action Board */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
            Visual Simulation: What Happens to One Parent Message
          </h3>
          <p className="text-xs text-slate-500">
            See how the exact same update gets buried in a family group chat
            versus converted into accountable actions in SaathCare.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Realistic WhatsApp Mockup */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#EFEAE2] shadow-sm">
            {/* WhatsApp Header */}
            <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-200/20 text-xs font-bold">
                  FG
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">
                    Sharma Family Group
                  </p>
                  <p className="text-[11px] text-emerald-100/80">
                    Maa, Aarav, Priya, Rohan, Meera
                  </p>
                </div>
              </div>
              <MessageCircle className="h-4 w-4 text-emerald-100" />
            </div>

            {/* Chat Bubbles */}
            <div className="space-y-2.5 p-4 text-xs">
              <div className="max-w-[88%] rounded-xl rounded-tl-none bg-white p-3 shadow-xs">
                <p className="font-bold text-rose-700">Kamla Devi (Maa)</p>
                <p className="mt-1 leading-relaxed text-slate-800">
                  I took my morning medicine. My BP tablets will finish in two
                  days. The doctor asked me to return on Friday. I have had
                  chest pain since this morning.
                </p>
                <p className="mt-1 text-right text-[10px] text-slate-400">
                  09:14 AM
                </p>
              </div>

              <div className="ml-auto max-w-[70%] rounded-xl rounded-tr-none bg-[#D9FDD3] p-2.5 shadow-xs">
                <p className="font-bold text-teal-900">Rohan</p>
                <p className="mt-0.5 text-slate-800">
                  Okay Maa, take rest 👍
                </p>
                <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-slate-500">
                  09:18 AM <CheckCheck className="h-3 w-3 text-sky-500" />
                </p>
              </div>

              <div className="max-w-[78%] rounded-xl rounded-tl-none bg-white/80 p-2.5 opacity-80 shadow-xs">
                <p className="font-bold text-indigo-700">Priya</p>
                <p className="mt-0.5 text-slate-700">
                  Forwarded: Good morning everyone! 🌞☕
                </p>
                <p className="mt-0.5 text-right text-[10px] text-slate-400">
                  09:42 AM
                </p>
              </div>

              <div className="max-w-[78%] rounded-xl rounded-tl-none bg-white/75 p-2.5 opacity-75 shadow-xs">
                <p className="font-bold text-amber-700">Aarav</p>
                <p className="mt-0.5 text-slate-700">
                  Stuck in sprint review till 7pm today 😅
                </p>
                <p className="mt-0.5 text-right text-[10px] text-slate-400">
                  10:05 AM
                </p>
              </div>

              <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-center text-[11px] font-semibold text-rose-800">
                Result: Chest pain buried · No task owner · Medicine &amp; Friday
                visit forgotten
              </div>
            </div>
          </div>

          {/* SaathCare Structured Extraction Mockup */}
          <div className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50/50 to-white p-5 shadow-sm">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-teal-900">
                  <ShieldCheck className="h-5 w-5 text-teal-700" />
                  <h4 className="font-[family-name:var(--font-display)] text-base font-bold">
                    SaathCare Action Layer
                  </h4>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  Zero Signals Lost
                </span>
              </div>

              {/* Urgent Alert */}
              <div className="rounded-xl border-2 border-rose-500 bg-rose-600 p-3.5 text-white shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  <AlertTriangle className="h-4 w-4" />
                  Urgent Family Alert Flagged
                </div>
                <p className="mt-1 text-xs text-rose-50">
                  Phrase detected: <strong>“chest pain”</strong> — pinned to
                  top of dashboard with immediate call prompt.
                </p>
              </div>

              {/* Extracted Tasks */}
              <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-3.5 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                    <Pill className="h-3 w-3" /> Medication
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                    <UserCheck className="h-3 w-3" /> Owner: Aarav
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-900">
                  Refill prescribed medication (BP tablets)
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 border-l-4 border-l-sky-500 bg-white p-3.5 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                    <CalendarClock className="h-3 w-3" /> Appointment
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                    <UserCheck className="h-3 w-3" /> Owner: Priya
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-900">
                  Schedule &amp; coordinate Friday doctor visit
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Everyone sees who owns each task and when it is completed.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Matrix */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
            WhatsApp vs. SaathCare
          </h3>
          <p className="text-xs text-slate-500">
            Primarily communication vs. structured coordination and
            accountability.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-6 py-3">WhatsApp (Group Chat)</th>
                <th className="px-6 py-3 text-teal-800">
                  SaathCare (Care Coordinator)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.whatsapp} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 text-slate-600">{row.whatsapp}</td>
                  <td className="px-6 py-3.5 font-medium text-slate-900">
                    {row.saathcare}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Future Product Direction: Work WITH WhatsApp */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-slate-900">
          Strongest Product Direction: Work With WhatsApp, Not Against It
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Parents continue using a familiar interface while SaathCare provides
          the structured coordination layer behind it.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {WHATSAPP_INTEGRATION_FLOW.map((item, idx) => (
            <div key={item.step} className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2 text-xs font-semibold text-teal-950">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-700 text-[10px] font-bold text-white">
                  {item.step}
                </span>
                <span>{item.label}</span>
              </div>
              {idx < WHATSAPP_INTEGRATION_FLOW.length - 1 && (
                <ArrowRight className="h-4 w-4 text-slate-400" />
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
