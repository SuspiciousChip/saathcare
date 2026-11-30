"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock3,
  Heart,
  HeartHandshake,
  Home,
  MapPin,
  MessageCircle,
  Pill,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  analyzeCheckInText,
  DEMO_CHECK_IN,
  FAMILY_MEMBERS,
  PRESET_CHECK_INS,
} from "@/lib/care-engine";
import {
  checkBackendHealth,
  fetchDashboard,
  resetLocalDemoState,
  submitCheckIn,
  updateTask,
} from "@/lib/api";
import { CareTask, DashboardResponse, TaskCategory, TaskStatus } from "@/lib/types";

const HAS_REMOTE_URL = Boolean(process.env.NEXT_PUBLIC_API_URL);
const EMPTY_DASHBOARD: DashboardResponse = {
  checkIns: [],
  tasks: [],
  counts: { open: 0, completed: 0, urgent: 0, totalCheckIns: 0 },
};

const CATEGORY_INFO: Record<TaskCategory, { label: string; icon: typeof Pill }> = {
  medication: { label: "Medication", icon: Pill },
  appointment: { label: "Appointment", icon: CalendarDays },
  household: { label: "Home & essentials", icon: Home },
};

const FILTERS: { value: "all" | TaskStatus; label: string }[] = [
  { value: "all", label: "Everything" },
  { value: "open", label: "To do" },
  { value: "completed", label: "Done" },
];

function shortTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function relativeTime(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return minutes + " min ago";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + " hr ago";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(value));
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function taskForCheckIn(task: CareTask) {
  const info = CATEGORY_INFO[task.category];
  const Icon = info.icon;
  return (
    <span className={"category-icon category-icon--" + task.category} aria-label={info.label}>
      <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

export default function Home() {
  const [engineMode, setEngineMode] = useState<"local" | "remote">(HAS_REMOTE_URL ? "remote" : "local");
  const [healthOk, setHealthOk] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardResponse>(EMPTY_DASHBOARD);
  const [parentName, setParentName] = useState(DEMO_CHECK_IN.parentName);
  const [city, setCity] = useState(DEMO_CHECK_IN.city);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taskFilter, setTaskFilter] = useState<"all" | TaskStatus>("all");
  const [toast, setToast] = useState("");
  const [formError, setFormError] = useState("");
  const [pendingTaskIds, setPendingTaskIds] = useState<string[]>([]);

  const analysis = useMemo(() => analyzeCheckInText(message), [message]);
  const urgentCheckIns = dashboard.checkIns.filter((item) => item.urgent);
  const shownTasks = dashboard.tasks.filter((task) => taskFilter === "all" || task.status === taskFilter);
  const parentInFocus = dashboard.checkIns[0]?.parentName ?? "Kamla Devi";
  const parentCity = dashboard.checkIns[0]?.city ?? "Jaipur, Rajasthan";

  const notify = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((current) => (current === text ? "" : current)), 3600);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      const health = await checkBackendHealth(engineMode === "remote");
      if (!active) return;
      setHealthOk(health.ok);
      try {
        const result = await fetchDashboard(engineMode === "remote");
        if (active) setDashboard(result.data);
      } catch {
        if (!active) return;
        if (engineMode === "remote") {
          setEngineMode("local");
          setHealthOk(false);
          notify("The connected API is unavailable. Showing the local demo instead.");
        }
        const fallback = await fetchDashboard(false);
        if (active) setDashboard(fallback.data);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [engineMode, notify]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!parentName.trim()) {
      setFormError("Add the name of the person sharing this update.");
      return;
    }
    if (!message.trim()) {
      setFormError("Write a short update before sending it to your family.");
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await submitCheckIn(
        { parentName: parentName.trim(), city: city.trim(), message: message.trim() },
        engineMode === "remote"
      );
      const nextDashboard = result.dashboard ?? (await fetchDashboard(engineMode === "remote")).data;
      setDashboard(nextDashboard);
      setMessage("");
      if (result.checkIn.urgent) {
        notify("Update saved. A family alert is now visible on the board.");
      } else if (result.createdTasks.length) {
        notify(result.createdTasks.length + " care task" + (result.createdTasks.length === 1 ? "" : "s") + " added to the family board.");
      } else {
        notify("Check-in saved for " + result.checkIn.parentName + ".");
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not save this update. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function choosePreset(preset: (typeof PRESET_CHECK_INS)[number]) {
    setParentName(preset.parentName);
    setCity(preset.city);
    setMessage(preset.message);
    setFormError("");
    document.getElementById("check-in")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function patchTask(taskId: string, patch: { assignee?: string | null; status?: TaskStatus }) {
    if (pendingTaskIds.includes(taskId)) return;
    setPendingTaskIds((current) => [...current, taskId]);
    try {
      const result = await updateTask(taskId, patch, engineMode === "remote");
      const nextDashboard = result.dashboard ?? (await fetchDashboard(engineMode === "remote")).data;
      setDashboard(nextDashboard);
      notify(patch.status === "completed" ? "Marked as taken care of." : patch.status === "open" ? "Task moved back to your list." : patch.assignee ? "Task shared with " + patch.assignee + "." : "Task is unassigned.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not update this task.");
    } finally {
      setPendingTaskIds((current) => current.filter((id) => id !== taskId));
    }
  }

  function resetDemo() {
    setEngineMode("local");
    setDashboard(resetLocalDemoState());
    setParentName(DEMO_CHECK_IN.parentName);
    setCity(DEMO_CHECK_IN.city);
    setMessage("");
    setTaskFilter("all");
    notify("Demo family board restored.");
  }

  return (
    <main className="app-shell">
      <div className="ambient ambient--top" aria-hidden="true" />
      <header className="topbar wrap">
        <a className="brand" href="#home" aria-label="SaathCare home">
          <span className="brand-mark"><HeartHandshake size={20} strokeWidth={1.9} /></span>
          <span>saath<span>care</span></span>
        </a>
        <nav className="topnav" aria-label="Main navigation">
          <a className="topnav-link topnav-link--active" href="#home">Family home</a>
          <a className="topnav-link" href="#care-board">Care board</a>
          <a className="topnav-link" href="#check-in">New update</a>
        </nav>
        <div className="topbar-right">
          <span className={"connection-chip " + (healthOk ? "connection-chip--ok" : "connection-chip--local")}>
            <span className="connection-dot" />
            {engineMode === "remote" ? "Connected" : "Demo family"}
          </span>
          {HAS_REMOTE_URL && (
            <button className="quiet-icon-button" onClick={() => setEngineMode(engineMode === "remote" ? "local" : "remote")} aria-label="Switch data mode" title="Switch data mode">
              <RotateCcw size={16} />
            </button>
          )}
          <button className="avatar avatar--small" aria-label="Family profile">AK</button>
        </div>
      </header>

      <section className="hero wrap" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-star"><Sparkles size={13} /></span> A LITTLE CLOSER, EVERY DAY</div>
          <h1>Care feels lighter<br />when it&apos;s <em>shared.</em></h1>
          <p className="hero-description">A calm place for your family to stay in sync with the little things that make a big difference.</p>
          <div className="hero-actions">
            <a className="button button--primary" href="#check-in">Share an update <ArrowRight size={16} /></a>
            <a className="text-link" href="#care-board">See the family board <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-footnote"><ShieldCheck size={15} /> Just for your family, one thoughtful step at a time.</div>
        </div>
        <div className="hero-art" aria-label="Illustration showing a family connected through care updates" role="img">
          <div className="hero-art-glow" />
          <div className="orbit orbit--one" />
          <div className="orbit orbit--two" />
          <span className="orbit-dot orbit-dot--one" /><span className="orbit-dot orbit-dot--two" /><span className="orbit-dot orbit-dot--three" />
          <div className="art-label art-label--top"><span className="art-label-icon"><Heart size={13} fill="currentColor" /></span> A shared rhythm</div>
          <div className="care-note">
            <div className="care-note-top"><span className="care-note-label">TODAY&apos;S CHECK-IN</span><span className="live-indicator"><span /> NEW</span></div>
            <p>“I&apos;m feeling good today. My tablets are running low for next week.”</p>
            <div className="care-note-bottom"><span className="avatar avatar--note">KD</span><span><b>Kamla Devi</b><small>Jaipur · 10:42 AM</small></span><span className="care-note-check"><Check size={14} /></span></div>
          </div>
          <div className="art-task"><span className="art-task-icon"><Pill size={15} /></span><span><b>Medicine refill</b><small>Picked up by Priya</small></span><CheckCircle2 size={17} className="art-task-done" /></div>
          <div className="art-label art-label--bottom"><Users size={14} /> 4 people, one shared picture</div>
          <svg className="hero-flower" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 13c10 20 18 29 39 34-21 5-29 14-39 34-10-20-18-29-39-34 21-5 29-14 39-34Z" /><path d="M60 39c6 11 10 15 21 21-11 5-15 10-21 21-6-11-10-16-21-21 11-6 15-10 21-21Z" /></svg>
        </div>
      </section>

      <section className="family-strip wrap" aria-label="Your family">
        <div className="family-strip-copy"><span className="tiny-overline">YOUR FAMILY SPACE</span><strong>Keeping up with {parentInFocus}</strong><span className="family-location"><MapPin size={13} /> {parentCity}</span></div>
        <div className="family-members" aria-label="Family members">
          {FAMILY_MEMBERS.slice(0, 4).map((member, index) => <span className={"avatar family-avatar family-avatar--" + index} key={member.name} title={member.name}>{member.initials}</span>)}
          <span className="family-members-label">4 family members</span>
        </div>
        <div className="family-strip-note"><span className="small-sparkle"><Sparkles size={14} /></span> Every update brings you a little closer.</div>
      </section>

      {urgentCheckIns.length > 0 && (
        <section className="urgent-banner wrap" role="alert">
          <div className="urgent-banner-icon"><AlertTriangle size={19} /></div>
          <div className="urgent-banner-copy"><strong>SaathCare spotted a phrase that could need attention</strong><span>{urgentCheckIns[0].parentName}&apos;s update mentioned “{urgentCheckIns[0].urgentMatches[0]}”. Please check in with them directly.</span></div>
          <a href="#recent-updates" className="urgent-banner-link">View update <ArrowRight size={15} /></a>
        </section>
      )}

      <section className="board-section wrap" id="care-board">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-star"><Activity size={13} /></span> THE FAMILY BOARD</div><h2>A little care, <em>in motion.</em></h2><p>See what needs doing, and who&apos;s already on it.</p></div>
          <button className="button button--soft" onClick={resetDemo}><RotateCcw size={15} /> Reset demo</button>
        </div>

        <div className="summary-grid">
          <SummaryCard icon={<Circle size={17} />} label="Still to do" value={dashboard.counts.open} note="Needs a helping hand" tone="lavender" />
          <SummaryCard icon={<CheckCircle2 size={17} />} label="Taken care of" value={dashboard.counts.completed} note="Small wins add up" tone="mint" />
          <SummaryCard icon={<AlertTriangle size={17} />} label="Needs a check-in" value={dashboard.counts.urgent} note="Please follow up directly" tone="rose" />
          <SummaryCard icon={<MessageCircle size={17} />} label="Family updates" value={dashboard.counts.totalCheckIns} note="A shared picture of today" tone="peach" />
        </div>

        <div className="work-grid">
          <section className="panel tasks-panel" aria-labelledby="tasks-title">
            <div className="panel-heading">
              <div><span className="panel-kicker">THE NEXT LITTLE THINGS</span><h3 id="tasks-title">Care tasks <span className="count-bubble">{dashboard.counts.open}</span></h3></div>
              <div className="filter-tabs" role="group" aria-label="Filter care tasks">
                {FILTERS.map((filter) => <button key={filter.value} className={taskFilter === filter.value ? "filter-tab filter-tab--active" : "filter-tab"} onClick={() => setTaskFilter(filter.value)}>{filter.label}</button>)}
              </div>
            </div>
            <div className="task-list">
              {isLoading ? <div className="loading-state"><span className="loading-line" /><span className="loading-line loading-line--short" /><span className="loading-line" /></div> : shownTasks.length ? shownTasks.map((task) => <TaskRow key={task.id} task={task} pending={pendingTaskIds.includes(task.id)} onAssign={(assignee) => void patchTask(task.id, { assignee })} onToggle={() => void patchTask(task.id, { status: task.status === "open" ? "completed" : "open" })} />) : <div className="empty-state"><span className="empty-state-icon"><CheckCircle2 size={20} /></span><strong>{taskFilter === "completed" ? "No completed tasks yet" : taskFilter === "open" ? "Nothing waiting right now" : "Your family board is ready"}</strong><span>{taskFilter === "open" ? "New care needs will show up here." : "Share an update and we’ll help turn it into next steps."}</span><a href="#check-in">Add a check-in <ArrowRight size={14} /></a></div>}
            </div>
            <div className="panel-footer"><span><ShieldCheck size={14} /> Suggested tasks are here to help your family coordinate.</span><a href="#how-it-works">How it works <ArrowRight size={13} /></a></div>
          </section>

          <section className="panel checkin-panel" id="check-in" aria-labelledby="checkin-title">
            <div className="panel-heading checkin-heading"><div><span className="panel-kicker">A NOTE FROM HOME</span><h3 id="checkin-title">Share an update</h3></div><span className="panel-heading-icon"><MessageCircle size={17} /></span></div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label className="field"><span>Who&apos;s sharing?</span><input value={parentName} onChange={(event) => setParentName(event.target.value)} maxLength={80} placeholder="Parent or family member" /></label>
                <label className="field field--city"><span>City</span><input value={city} onChange={(event) => setCity(event.target.value)} maxLength={80} placeholder="City" /></label>
              </div>
              <label className="field"><span>What&apos;s on your mind today?</span><textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} rows={5} placeholder="A short note about how today is going, or anything the family should help with…" /></label>
              {message.trim() && <div className="analysis-preview" aria-live="polite"><span className="analysis-sparkle"><Sparkles size={14} /></span><div><strong>{analysis.urgent ? "Something may need quick attention" : analysis.categories.length ? "A few helpful next steps spotted" : "Thanks for sharing this update"}</strong><span>{analysis.urgent ? "We’ve highlighted this for your family. This isn’t a diagnosis." : analysis.categories.length ? analysis.categories.map((item) => item.category === "household" ? "Home & essentials" : CATEGORY_INFO[item.category].label).join(" · ") + " suggested" : "Your family can add tasks when needed."}</span></div></div>}
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="submit-row"><span className="privacy-note"><ShieldCheck size={14} /> Shared with your family</span><button className="button button--primary button--send" type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Send update"} <Send size={15} /></button></div>
            </form>
            <div className="sample-area"><span className="sample-label">TRY A SAMPLE</span><div className="sample-buttons">{PRESET_CHECK_INS.map((preset, index) => <button className="sample-button" key={preset.label} onClick={() => choosePreset(preset)}><span className={"sample-dot sample-dot--" + index} />{preset.label}<ChevronDown size={13} /></button>)}</div></div>
          </section>
        </div>
      </section>

      <section className="updates-section wrap" id="recent-updates">
        <div className="section-heading section-heading--compact"><div><div className="eyebrow"><span className="eyebrow-star"><MessageCircle size={13} /></span> THE LATEST FROM HOME</div><h2>Little moments, <em>kept close.</em></h2></div><span className="update-count">{dashboard.checkIns.length} updates</span></div>
        <div className="updates-list">{isLoading ? <div className="update-placeholder" /> : dashboard.checkIns.length ? dashboard.checkIns.slice(0, 4).map((checkIn) => <article className="update-card" key={checkIn.id}><div className="update-avatar">{initials(checkIn.parentName)}</div><div className="update-main"><div className="update-topline"><strong>{checkIn.parentName}</strong><span className="update-city"><MapPin size={12} /> {checkIn.city || "Home"}</span><span className="update-time"><Clock3 size={12} /> {relativeTime(checkIn.createdAt)}</span></div><p>{checkIn.message}</p><div className="update-tags">{checkIn.urgent && <span className="tag tag--urgent"><AlertTriangle size={12} /> Needs attention</span>}{checkIn.detectedCategories.map((category) => <span className={"tag tag--" + category} key={category}>{CATEGORY_INFO[category].label}</span>)}{!checkIn.urgent && !checkIn.detectedCategories.length && <span className="tag tag--calm"><Heart size={12} /> All is well</span>}</div></div><span className="update-clock">{shortTime(checkIn.createdAt)}</span></article>) : <div className="updates-empty"><MessageCircle size={17} /><span>Your family&apos;s updates will appear here.</span></div>}</div>
      </section>

      <section className="how-section wrap" id="how-it-works"><div className="how-intro"><div className="eyebrow"><span className="eyebrow-star"><Heart size={13} /></span> CARE, MADE A LITTLE EASIER</div><h2>From a simple note<br />to <em>someone showing up.</em></h2><p>SaathCare helps turn everyday family updates into visible, shared next steps.</p></div><div className="how-steps"><Step number="01" title="Share what’s happening" text="A short check-in keeps everyone in the loop." /><Step number="02" title="See what could help" text="Possible care needs become clear suggestions." /><Step number="03" title="Show up together" text="Assign a task, lend a hand, mark it done." /></div></section>

      <footer className="footer wrap"><a className="brand brand--footer" href="#home"><span className="brand-mark"><HeartHandshake size={18} /></span><span>saath<span>care</span></span></a><span className="footer-note"><ShieldCheck size={14} /> A family coordination tool, not medical advice.</span><span className="footer-love">Made with care, in India <span>♥</span></span></footer>
      {toast && <div className="toast" role="status"><CheckCircle2 size={17} />{toast}</div>}
    </main>
  );
}

function SummaryCard({ icon, label, value, note, tone }: { icon: ReactNode; label: string; value: number; note: string; tone: string }) {
  return <article className={"summary-card summary-card--" + tone}><span className="summary-icon">{icon}</span><div className="summary-value">{value}</div><div className="summary-label">{label}</div><div className="summary-note">{note}</div></article>;
}

function TaskRow({ task, pending, onAssign, onToggle }: { task: CareTask; pending: boolean; onAssign: (name: string | null) => void; onToggle: () => void }) {
  const done = task.status === "completed";
  return <article className={"task-row " + (done ? "task-row--done" : "")}>
    <button className={"task-check " + (done ? "task-check--done" : "")} onClick={onToggle} disabled={pending} aria-label={done ? "Reopen " + task.title : "Mark " + task.title + " done"}>{done ? <Check size={15} /> : <Circle size={19} strokeWidth={1.5} />}</button>
    {taskForCheckIn(task)}
    <div className="task-main"><div className="task-title-line"><strong>{task.title}</strong>{task.urgent && <span className="mini-urgent"><AlertTriangle size={11} /> Check soon</span>}</div><div className="task-subline"><span>{task.parentName}</span><span className="subline-separator">·</span><span>{relativeTime(task.createdAt)}</span></div></div>
    <label className="assignee-select"><span className="sr-only">Assign {task.title}</span><select value={task.assignee ?? ""} onChange={(event) => onAssign(event.target.value || null)} disabled={pending} aria-label={"Assign task: " + task.title}><option value="">Choose owner</option>{FAMILY_MEMBERS.map((member) => <option key={member.name} value={member.name}>{member.name}</option>)}</select><ChevronDown size={13} aria-hidden="true" /></label>
  </article>;
}

function Step({ number, title, text }: { number: string; title: string; text: string }) {
  return <article className="how-step"><span className="step-number">{number}</span><div><h3>{title}</h3><p>{text}</p></div><ArrowRight size={16} className="step-arrow" /></article>;
}
