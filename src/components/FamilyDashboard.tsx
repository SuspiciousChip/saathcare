"use client";

import { useState } from "react";
import { AlertTriangle, CalendarClock, Check, Circle, Clock3, Home, Pill, UserRound } from "lucide-react";
import { CareTask, CheckIn, DashboardCounts, TaskStatus } from "@/lib/types";

interface FamilyDashboardProps {
  checkIns: CheckIn[];
  tasks: CareTask[];
  counts: DashboardCounts;
  highlightedCheckInId: string | null;
  onHighlightCheckIn: (checkInId: string | null) => void;
  onAssignTask: (taskId: string, assignee: string | null) => Promise<void>;
  onToggleTaskStatus: (taskId: string, nextStatus: TaskStatus) => Promise<void>;
}

const CATEGORY = {
  medication: { label: "Medication", icon: Pill },
  appointment: { label: "Appointment", icon: CalendarClock },
  household: { label: "Household", icon: Home },
} as const;

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(value));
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
  const [filter, setFilter] = useState<"open" | "completed">("open");
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const visibleTasks = tasks.filter((task) => task.status === filter);

  const runTaskUpdate = async (taskId: string, operation: () => Promise<void>) => {
    setPending((current) => ({ ...current, [taskId]: true }));
    setErrors((current) => ({ ...current, [taskId]: "" }));
    try {
      await operation();
    } catch (caught) {
      setErrors((current) => ({ ...current, [taskId]: caught instanceof Error ? caught.message : "The task could not be updated." }));
    } finally {
      setPending((current) => ({ ...current, [taskId]: false }));
    }
  };

  return (
    <section className="care-board" aria-labelledby="board-title" data-visual="live-care-board">
      <div className="board-heading">
        <div>
          <h2 id="board-title">Care workspace</h2>
          <p>Every task stays linked to the update that created it.</p>
        </div>
        <dl className="care-counts" aria-label="Care workspace counts">
          <div><dt>Open</dt><dd>{counts.open}</dd></div>
          <div><dt>Completed</dt><dd>{counts.completed}</dd></div>
          <div className={counts.urgent ? "has-urgent" : ""}><dt>Urgent</dt><dd>{counts.urgent}</dd></div>
          <div><dt>Check-ins</dt><dd>{counts.totalCheckIns}</dd></div>
        </dl>
      </div>

      {counts.urgent > 0 && (
        <div className="urgent-safety" role="alert">
          <AlertTriangle aria-hidden="true" />
          <div>
            <strong>Urgent language detected</strong>
            <p>SaathCare does not provide medical advice. If someone may be in danger, contact local emergency services or a trusted person immediately.</p>
          </div>
        </div>
      )}

      <div className="board-columns">
        <div className="task-column">
          <div className="column-heading">
            <h3>Care tasks</h3>
            <div className="segmented-control" aria-label="Task status">
              <button type="button" aria-pressed={filter === "open"} onClick={() => setFilter("open")}>Open</button>
              <button type="button" aria-pressed={filter === "completed"} onClick={() => setFilter("completed")}>Completed</button>
            </div>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <Circle aria-hidden="true" />
              <h4>No care tasks yet</h4>
              <p>When a check-in mentions medicine, an appointment, or household support, the follow-up appears here.</p>
            </div>
          ) : visibleTasks.length === 0 ? (
            <div className="empty-state compact"><h4>No {filter} tasks</h4><p>Choose the other status to see the rest of the care board.</p></div>
          ) : (
            <div className="task-list">
              {visibleTasks.map((task) => {
                const meta = CATEGORY[task.category];
                const Icon = meta.icon;
                const isBusy = pending[task.id];
                return (
                  <article className={`task-row ${task.urgent ? "is-urgent" : ""}`} key={task.id}>
                    <div className="task-icon"><Icon aria-hidden="true" /></div>
                    <div className="task-copy">
                      <div className="task-meta">
                        <span>{meta.label}</span>
                        {task.urgent && <span className="urgent-label"><AlertTriangle /> Urgent</span>}
                      </div>
                      <h4>{task.title}</h4>
                      <button type="button" className="source-link" onClick={() => onHighlightCheckIn(task.checkInId)}>
                        From {task.parentName}’s check-in
                      </button>
                      <div className="task-controls">
                        <label>
                          <UserRound aria-hidden="true" />
                          <span className="sr-only">Owner for {task.title}</span>
                          <input
                            key={`${task.id}-${task.assignee ?? "unassigned"}`}
                            defaultValue={task.assignee ?? ""}
                            placeholder="Add owner"
                            disabled={isBusy}
                            onBlur={(event) => {
                              const value = event.target.value.trim();
                              if (value !== (task.assignee ?? "")) runTaskUpdate(task.id, () => onAssignTask(task.id, value || null));
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          className="task-status-button"
                          disabled={isBusy}
                          onClick={() => runTaskUpdate(task.id, () => onToggleTaskStatus(task.id, task.status === "open" ? "completed" : "open"))}
                        >
                          <Check aria-hidden="true" /> {task.status === "open" ? "Mark complete" : "Reopen task"}
                        </button>
                      </div>
                      {errors[task.id] && <p className="form-error" role="alert">{errors[task.id]}</p>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="checkin-column">
          <div className="column-heading"><h3>Check-in history</h3><span>{checkIns.length} total</span></div>
          {checkIns.length === 0 ? (
            <div className="empty-state">
              <Clock3 aria-hidden="true" />
              <h4>No check-ins yet</h4>
              <p>Record the first family update above. Only information you submit will appear here.</p>
            </div>
          ) : (
            <div className="checkin-list">
              {checkIns.map((checkIn) => (
                <article
                  id={`checkin-${checkIn.id}`}
                  key={checkIn.id}
                  className={`checkin-row ${checkIn.urgent ? "is-urgent" : ""} ${highlightedCheckInId === checkIn.id ? "is-highlighted" : ""}`}
                  onClick={() => onHighlightCheckIn(checkIn.id)}
                >
                  <div className="checkin-title"><h4>{checkIn.parentName}</h4><time>{formatTime(checkIn.createdAt)}</time></div>
                  <p>{checkIn.message}</p>
                  <div className="checkin-meta">
                    {checkIn.city && <span>{checkIn.city}</span>}
                    {checkIn.urgent && <span className="urgent-label"><AlertTriangle /> Urgent language detected</span>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
