"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  History,
  Home,
  Link2,
  ListChecks,
  Pill,
  UserCheck,
  Users,
} from "lucide-react";
import { FAMILY_MEMBERS } from "@/lib/care-engine";
import {
  CareTask,
  CheckIn,
  DashboardCounts,
  TaskCategory,
  TaskStatus,
} from "@/lib/types";

interface FamilyDashboardProps {
  checkIns: CheckIn[];
  tasks: CareTask[];
  counts: DashboardCounts;
  highlightedCheckInId: string | null;
  onHighlightCheckIn: (checkInId: string | null) => void;
  onAssignTask: (taskId: string, assignee: string | null) => Promise<void>;
  onToggleTaskStatus: (taskId: string, nextStatus: TaskStatus) => Promise<void>;
}

type FilterOption = "all" | "open" | "completed" | TaskCategory;

const CATEGORY_STYLES: Record<
  TaskCategory,
  { label: string; icon: typeof Pill; badge: string; border: string }
> = {
  medication: {
    label: "Medication",
    icon: Pill,
    badge: "bg-amber-100 text-amber-900 border-amber-200",
    border: "border-l-amber-500",
  },
  appointment: {
    label: "Appointment",
    icon: CalendarClock,
    badge: "bg-sky-100 text-sky-900 border-sky-200",
    border: "border-l-sky-500",
  },
  household: {
    label: "Household",
    icon: Home,
    badge: "bg-violet-100 text-violet-900 border-violet-200",
    border: "border-l-violet-500",
  },
};

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.round(diffMs / 60_000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function FamilyDashboard({
  checkIns,
  tasks,
  counts,
  highlightedCheckInId,
  onHighlightCheckIn,
  onAssignTask,
  onToggleTaskStatus,
}: FamilyDashboardProps) {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [pendingTaskIds, setPendingTaskIds] = useState<Record<string, boolean>>({});
  const [taskErrors, setTaskErrors] = useState<Record<string, string>>({});

  const filteredTasks = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "open" || filter === "completed") return t.status === filter;
    return t.category === filter;
  });

  const handleAssign = async (taskId: string, value: string) => {
    setPendingTaskIds((prev) => ({ ...prev, [taskId]: true }));
    setTaskErrors((prev) => {
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
    try {
      await onAssignTask(taskId, value || null);
    } catch (err) {
      setTaskErrors((prev) => ({
        ...prev,
        [taskId]:
          err instanceof Error ? err.message : "Failed to update assignee.",
      }));
    } finally {
      setPendingTaskIds((prev) => {
        const next = { ...prev };
        delete next[taskId];
        return next;
      });
    }
  };

  const handleToggle = async (task: CareTask) => {
    const taskId = task.id;
    setPendingTaskIds((prev) => ({ ...prev, [taskId]: true }));
    setTaskErrors((prev) => {
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
    try {
      await onToggleTaskStatus(
        taskId,
        task.status === "open" ? "completed" : "open"
      );
    } catch (err) {
      setTaskErrors((prev) => ({
        ...prev,
        [taskId]:
          err instanceof Error ? err.message : "Failed to update task status.",
      }));
    } finally {
      setPendingTaskIds((prev) => {
        const next = { ...prev };
        delete next[taskId];
        return next;
      });
    }
  };

  const totalTasks = tasks.length;
  const completionPct =
    totalTasks > 0 ? Math.round((counts.completed / totalTasks) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Weekly Care Summary Progress Bar */}
      <div className="rounded-2xl border border-teal-200/70 bg-gradient-to-r from-[#0F3D3E] via-[#134E50] to-[#0D3435] p-5 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-200/90">
              Weekly Care Coordination Pulse
            </p>
            <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold">
              {counts.completed} of {totalTasks} care needs handled ({completionPct}%)
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {FAMILY_MEMBERS.map((m) => {
              const assignedCount = tasks.filter(
                (t) => t.assignee === m.name && t.status === "open"
              ).length;
              return (
                <span
                  key={m.name}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-teal-50 ring-1 ring-white/15"
                >
                  <span className="font-bold">{m.name}</span>
                  <span className="rounded-full bg-teal-400/20 px-1.5 text-[10px] font-bold text-teal-200">
                    {assignedCount}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-black/25">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-300 via-emerald-300 to-teal-200 transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Open Tasks
            </span>
            <ListChecks className="h-4 w-4 text-teal-700" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-extrabold text-slate-900">
            {counts.open}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">Needs family owner</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Completed
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-extrabold text-emerald-700">
            {counts.completed}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">Handled & closed</p>
        </div>

        <div
          className={`rounded-2xl border p-4 shadow-2xs ${
            counts.urgent > 0
              ? "border-rose-200 bg-rose-50/70"
              : "border-slate-200/90 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                counts.urgent > 0 ? "text-rose-700" : "text-slate-500"
              }`}
            >
              Urgent Alerts
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                counts.urgent > 0 ? "text-rose-600" : "text-slate-400"
              }`}
            />
          </div>
          <p
            className={`mt-2 font-[family-name:var(--font-display)] text-2xl font-extrabold ${
              counts.urgent > 0 ? "text-rose-700" : "text-slate-900"
            }`}
          >
            {counts.urgent}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Immediate attention
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Check-ins
            </span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-extrabold text-slate-900">
            {counts.totalCheckIns}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Originating updates
          </p>
        </div>
      </div>

      {/* Shared Family Task Board */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
              Shared Family Task Board
            </h2>
            <p className="text-xs text-slate-500">
              Claim responsibility, coordinate across cities, and mark handled.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: `All (${tasks.length})` },
                { id: "open", label: `Open (${counts.open})` },
                { id: "completed", label: `Completed (${counts.completed})` },
                { id: "medication", label: "Medication" },
                { id: "appointment", label: "Appointment" },
                { id: "household", label: "Household" },
              ] as { id: FilterOption; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  filter === tab.id
                    ? "bg-[#0F3D3E] text-white shadow-2xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {filteredTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                No tasks match this filter.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Submit a parent check-in on the left to generate tasks.
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const style = CATEGORY_STYLES[task.category];
              const Icon = style.icon;
              const isCompleted = task.status === "completed";
              const isBusy = Boolean(pendingTaskIds[task.id]);
              const taskError = taskErrors[task.id];
              const isLinked = highlightedCheckInId === task.checkInId;

              return (
                <div
                  key={task.id}
                  onMouseEnter={() => onHighlightCheckIn(task.checkInId)}
                  onMouseLeave={() => onHighlightCheckIn(null)}
                  className={`animate-slide-up rounded-xl border border-l-4 p-4 transition-all ${
                    style.border
                  } ${
                    isCompleted
                      ? "border-slate-200/70 bg-slate-50/70 opacity-80"
                      : isLinked
                      ? "border-teal-300 bg-teal-50/30 shadow-sm"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
                        >
                          <Icon className="h-3 w-3" />
                          {style.label}
                        </span>
                        {task.urgent && !isCompleted && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700 ring-1 ring-rose-300">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            Urgent Context
                          </span>
                        )}
                        <span className="font-mono text-[11px] text-slate-400">
                          {task.id}
                        </span>
                        <span className="text-xs font-medium text-slate-600">
                          · For <strong>{task.parentName}</strong>
                        </span>
                      </div>

                      <h3
                        className={`mt-1.5 text-sm font-bold ${
                          isCompleted
                            ? "text-slate-500 line-through"
                            : "text-slate-900"
                        }`}
                      >
                        {task.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {task.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(task.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onHighlightCheckIn(task.checkInId);
                            document
                              .getElementById(`checkin-${task.checkInId}`)
                              ?.scrollIntoView({
                                behavior: "smooth",
                                block: "nearest",
                              });
                          }}
                          className="inline-flex items-center gap-1 font-mono text-teal-700 hover:underline"
                        >
                          <Link2 className="h-3 w-3" />
                          Source: {task.checkInId}
                        </button>
                      </div>
                    </div>

                    {/* Assignment & Completion Controls */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                      <div className="flex items-center gap-1.5">
                        <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                        <select
                          aria-label={`Assign owner for ${task.title}`}
                          disabled={isBusy}
                          value={task.assignee ?? ""}
                          onChange={(e) =>
                            handleAssign(task.id, e.target.value)
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition focus-visible:border-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40 ${
                            task.assignee
                              ? "border-teal-200 bg-teal-50 text-teal-900"
                              : "border-slate-200 bg-slate-50 text-slate-600"
                          }`}
                        >
                          <option value="">Unassigned</option>
                          {FAMILY_MEMBERS.map((m) => (
                            <option key={m.name} value={m.name}>
                              {m.name} ({m.city})
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggle(task)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          isCompleted
                            ? "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                            : "bg-emerald-600 text-white shadow-2xs hover:bg-emerald-700"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{isCompleted ? "Reopen" : "Mark Handled"}</span>
                      </button>
                      {taskError && (
                        <p
                          role="alert"
                          className="text-[11px] font-medium text-rose-600"
                        >
                          {taskError}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Check-in History & Accountability Feed */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
              <History className="h-4.5 w-4.5 text-teal-700" />
              Check-in History & Accountability
            </h2>
            <p className="text-xs text-slate-500">
              Every task remains linked to the originating check-in for a clear
              record.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {checkIns.map((ci) => {
            const linkedTasks = tasks.filter((t) => t.checkInId === ci.id);
            const isHighlighted = highlightedCheckInId === ci.id;

            return (
              <div
                key={ci.id}
                id={`checkin-${ci.id}`}
                className={`rounded-xl border p-4 transition-all ${
                  ci.urgent
                    ? "border-rose-300 bg-rose-50/40"
                    : isHighlighted
                    ? "border-teal-400 bg-teal-50/40 ring-2 ring-teal-500/20"
                    : "border-slate-200/80 bg-slate-50/40"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {ci.id}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {ci.parentName}
                    </span>
                    {ci.city && (
                      <span className="rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                        {ci.city}
                      </span>
                    )}
                    {ci.urgent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        Urgent
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {formatRelativeTime(ci.createdAt)}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  “{ci.message}”
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-500">
                    Generated {linkedTasks.length}{" "}
                    {linkedTasks.length === 1 ? "task" : "tasks"}:
                  </span>
                  {linkedTasks.length === 0 ? (
                    <span className="text-[11px] text-emerald-700">
                      Routine update (no action needed)
                    </span>
                  ) : (
                    linkedTasks.map((lt) => (
                      <span
                        key={lt.id}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-medium ${
                          lt.status === "completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200/80 text-slate-700"
                        }`}
                      >
                        {lt.id} · {lt.category} ({lt.status})
                      </span>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
