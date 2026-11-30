"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Home,
  MessageSquarePlus,
  Mic,
  Pill,
  Send,
  Sparkles,
  Square,
  Volume2,
  Zap,
} from "lucide-react";
import {
  analyzeCheckInText,
  DEMO_CHECK_IN,
  PRESET_CHECK_INS,
} from "@/lib/care-engine";
import { TaskCategory } from "@/lib/types";

interface CheckInComposerProps {
  onSubmit: (input: {
    parentName: string;
    city: string;
    message: string;
  }) => Promise<void>;
  isSubmitting: boolean;
}

const CATEGORY_META: Record<
  TaskCategory,
  { label: string; icon: typeof Pill; pillClass: string; highlightClass: string }
> = {
  medication: {
    label: "Medication",
    icon: Pill,
    pillClass: "bg-amber-100 text-amber-900 border-amber-300",
    highlightClass: "bg-amber-200/80 text-amber-950 rounded px-1 font-medium",
  },
  appointment: {
    label: "Appointment",
    icon: CalendarClock,
    pillClass: "bg-sky-100 text-sky-900 border-sky-300",
    highlightClass: "bg-sky-200/80 text-sky-950 rounded px-1 font-medium",
  },
  household: {
    label: "Household",
    icon: Home,
    pillClass: "bg-violet-100 text-violet-900 border-violet-300",
    highlightClass: "bg-violet-200/80 text-violet-950 rounded px-1 font-medium",
  },
};

export function CheckInComposer({
  onSubmit,
  isSubmitting,
}: CheckInComposerProps) {
  const [parentName, setParentName] = useState("Kamla Devi");
  const [city, setCity] = useState("Jaipur");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [voiceSimActive, setVoiceSimActive] = useState(false);
  const voiceTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const draftRevisionRef = useRef(0);

  const preview = useMemo(() => analyzeCheckInText(message), [message]);

  useEffect(() => {
    return () => {
      if (voiceTimerRef.current) clearInterval(voiceTimerRef.current);
    };
  }, []);

  const stopVoiceSim = () => {
    if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    setVoiceSimActive(false);
  };

  const handleSimulateVoice = () => {
    if (voiceSimActive) {
      stopVoiceSim();
      return;
    }
    setParentName(DEMO_CHECK_IN.parentName);
    setCity(DEMO_CHECK_IN.city);
    draftRevisionRef.current += 1;
    setMessage("");
    setError(null);
    setVoiceSimActive(true);

    const words = DEMO_CHECK_IN.message.split(" ");
    let idx = 0;
    voiceTimerRef.current = setInterval(() => {
      idx += 1;
      draftRevisionRef.current += 1;
      setMessage(words.slice(0, idx).join(" "));
      if (idx >= words.length) {
        stopVoiceSim();
      }
    }, 95);
  };

  const handlePreset = (preset: (typeof PRESET_CHECK_INS)[number]) => {
    stopVoiceSim();
    setParentName(preset.parentName);
    setCity(preset.city);
    draftRevisionRef.current += 1;
    setMessage(preset.message);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    stopVoiceSim();
    if (!parentName.trim()) {
      setError("Please enter the parent or family member's name.");
      return;
    }
    if (!message.trim()) {
      setError("Please write a short daily update.");
      return;
    }
    if (message.trim().length > 2000) {
      setError("Check-in update must be 2,000 characters or fewer.");
      return;
    }
    setError(null);
    const submittedRevision = draftRevisionRef.current;
    try {
      await onSubmit({ parentName, city, message });
      if (draftRevisionRef.current === submittedRevision) {
        draftRevisionRef.current += 1;
        setMessage("");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save check-in. Please try again."
      );
    }
  };

  const charCount = message.length;
  const charPct = Math.min(100, Math.round((charCount / 2000) * 100));

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-md backdrop-blur-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 ring-1 ring-teal-200">
            <MessageSquarePlus className="h-3.5 w-3.5" />
            Step 1 · Parent Check-in Studio
          </div>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-slate-900">
            One simple daily update
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            No complex forms. Type or preview voice-to-text — SaathCare extracts
            tasks and flags urgent concerns live.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSimulateVoice}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
            voiceSimActive
              ? "bg-rose-600 text-white shadow-sm ring-2 ring-rose-300"
              : "bg-teal-50 text-teal-900 ring-1 ring-teal-200 hover:bg-teal-100"
          }`}
          title="Simulate Amazon Transcribe voice check-in"
        >
          {voiceSimActive ? (
            <>
              <Square className="h-3 w-3 fill-current" />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Mic className="h-3.5 w-3.5 text-teal-700" />
              <span>Voice Preview</span>
            </>
          )}
        </button>
      </div>

      {/* Animated Voice Equalizer when simulating */}
      {voiceSimActive && (
        <div className="animate-slide-up flex items-center justify-between rounded-xl border border-teal-200 bg-gradient-to-r from-teal-950 to-[#0F3D3E] px-4 py-2.5 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <Volume2 className="h-4 w-4 text-teal-300" />
            <div>
              <p className="text-xs font-semibold">
                Streaming parent voice check-in…
              </p>
              <p className="text-[10px] text-teal-200/80">
                Amazon Transcribe preview (Kamla Devi · Jaipur)
              </p>
            </div>
          </div>
          <div className="flex h-5 items-end gap-1">
            <span className="eq-bar-1 h-5 w-1 rounded-full bg-teal-300" />
            <span className="eq-bar-2 h-5 w-1 rounded-full bg-emerald-300" />
            <span className="eq-bar-3 h-5 w-1 rounded-full bg-teal-200" />
            <span className="eq-bar-4 h-5 w-1 rounded-full bg-amber-300" />
            <span className="eq-bar-5 h-5 w-1 rounded-full bg-teal-300" />
          </div>
        </div>
      )}

      {/* Quick Demo Presets */}
      <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-teal-900">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            One-Click Demo Scenarios
          </span>
          <span className="text-[10px] text-teal-700">Click to auto-fill</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_CHECK_INS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePreset(preset)}
              className="group inline-flex items-center gap-1.5 rounded-lg border border-teal-200/80 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-950"
            >
              <span>{preset.label}</span>
              <span className="rounded bg-teal-100 px-1.5 py-0.5 font-mono text-[10px] text-teal-800 group-hover:bg-teal-200">
                {preset.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="parentName"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Parent / Family Member Name
            </label>
            <input
              id="parentName"
              type="text"
              value={parentName}
              onChange={(e) => {
                setParentName(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Kamla Devi"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
          <div>
            <label
              htmlFor="city"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              City
            </label>
            <input
              id="city"
              type="text"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Jaipur"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="checkInMessage"
              className="block text-xs font-semibold text-slate-700"
            >
              Daily Check-in Message
            </label>
            <span
              className={`font-mono text-[10px] ${
                charCount > 1800 ? "font-bold text-rose-600" : "text-slate-400"
              }`}
            >
              {charCount} / 2,000
            </span>
          </div>
          <textarea
            id="checkInMessage"
            rows={4}
            value={message}
            onChange={(e) => {
              draftRevisionRef.current += 1;
              setMessage(e.target.value);
              setError(null);
            }}
            placeholder='Try: "My BP tablets will finish in two days. The doctor asked me to return on Friday..."'
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
          />
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full transition-all duration-200 ${
                charCount > 1800 ? "bg-rose-500" : "bg-teal-500"
              }`}
              style={{ width: `${charPct}%` }}
            />
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
            {error}
          </p>
        )}

        {/* Live Deterministic Rule X-Ray */}
        {message.trim().length > 0 && (
          <div className="animate-slide-up rounded-xl border border-teal-200/80 bg-gradient-to-br from-slate-50 to-teal-50/30 p-3.5 shadow-inner">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-900">
                <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                Live Rule Extraction X-Ray
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-slate-500 ring-1 ring-slate-200">
                1 task / category
              </span>
            </div>

            {/* Highlighted text */}
            <p className="rounded-lg border border-slate-200/80 bg-white p-2.5 text-xs leading-relaxed text-slate-700">
              {preview.highlights.map((seg, i) => {
                if (seg.type === "normal") {
                  return <span key={i}>{seg.text}</span>;
                }
                if (seg.type === "urgent") {
                  return (
                    <mark
                      key={i}
                      className="rounded bg-rose-200 px-1 font-semibold text-rose-950"
                    >
                      {seg.text}
                    </mark>
                  );
                }
                return (
                  <mark key={i} className={CATEGORY_META[seg.type].highlightClass}>
                    {seg.text}
                  </mark>
                );
              })}
            </p>

            {/* Detected signals */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {preview.urgent && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                  <AlertTriangle className="h-3 w-3" />
                  Urgent Alert ({preview.urgentMatches.join(", ")})
                </span>
              )}
              {preview.categories.map((cat) => {
                const meta = CATEGORY_META[cat.category];
                const Icon = meta.icon;
                return (
                  <span
                    key={cat.category}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.pillClass}`}
                  >
                    <Icon className="h-3 w-3" />+ {meta.label} Task
                  </span>
                );
              })}
              {!preview.urgent && preview.categories.length === 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                  Routine update · No urgent or task triggers detected
                </span>
              )}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3D3E] to-[#135254] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:from-[#124A4C] hover:to-[#176366] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          <span>
            {isSubmitting
              ? "Processing Check-in..."
              : "Submit Check-in & Extract Tasks"}
          </span>
        </button>
      </form>
    </section>
  );
}
