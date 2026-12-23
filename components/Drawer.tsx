"use client";

import { useEffect, useState } from "react";
import { STAGES, type Application, type Round, type Stage } from "@/lib/types";
import { formatDate, formatDateTime, initials, urgency } from "@/lib/format";
import { IconCheck, IconExternal, IconPlus, IconTrash, IconX } from "./icons";

type DrawerProps = {
  app: Application;
  rounds: Round[];
  onClose: () => void;
  onPatch: (patch: Partial<Application>) => void;
  onDelete: () => void;
  onAddRound: (input: { name: string; scheduled_at: string | null; mode: string | null }) => void;
  onPatchRound: (id: string, patch: Partial<Round>) => void;
  onDeleteRound: (id: string) => void;
};

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => `${value}`.padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
    </label>
  );
}

export default function Drawer({
  app,
  rounds,
  onClose,
  onPatch,
  onDelete,
  onAddRound,
  onPatchRound,
  onDeleteRound,
}: DrawerProps) {
  const [notes, setNotes] = useState(app.notes ?? "");
  const [adding, setAdding] = useState(false);
  const [roundName, setRoundName] = useState("");
  const [roundWhen, setRoundWhen] = useState("");
  const [roundMode, setRoundMode] = useState("Video");

  useEffect(() => {
    setNotes(app.notes ?? "");
    setAdding(false);
    setRoundName("");
    setRoundWhen("");
  }, [app.id, app.notes]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const appRounds = rounds
    .filter((round) => round.application_id === app.id)
    .sort((a, b) => (a.scheduled_at ?? "9999").localeCompare(b.scheduled_at ?? "9999"));

  return (
    <>
      <div className="scrim" onClick={onClose} aria-hidden />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`${app.company} details`}>
        <header className="drawer__head">
          <span className="mono" aria-hidden>
            {initials(app.company)}
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h2 className="drawer__title">{app.company}</h2>
            <p className="drawer__role">{app.role}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <IconX />
          </button>
        </header>

        <div className="drawer__body">
          <div className="stepper" role="group" aria-label="Pipeline stage">
            {STAGES.map((stage) => (
              <button
                key={stage.id}
                type="button"
                data-active={app.stage === stage.id}
                onClick={() => onPatch({ stage: stage.id as Stage })}
                title={stage.hint}
              >
                <span className="dot" style={{ background: `var(--stage-${stage.id})` }} />
                {stage.label}
              </button>
            ))}
          </div>

          <section>
            <div className="section-head">
              <h3>Next step</h3>
              <span className="rule" />
              <span className="due" data-urgency={urgency(app.next_action_on)}>
                {formatDate(app.next_action_on)}
              </span>
            </div>
            <Field label="What happens next">
              <input
                className="inline-input"
                defaultValue={app.next_action ?? ""}
                placeholder="e.g. Round 2 · System design"
                onBlur={(event) => {
                  if (event.target.value !== (app.next_action ?? "")) {
                    onPatch({ next_action: event.target.value || null });
                  }
                }}
              />
            </Field>
            <Field label="Due on">
              <input
                className="inline-input"
                type="date"
                defaultValue={app.next_action_on ?? ""}
                onBlur={(event) => {
                  if (event.target.value !== (app.next_action_on ?? "")) {
                    onPatch({ next_action_on: event.target.value || null });
                  }
                }}
              />
            </Field>
          </section>

          <section>
            <div className="section-head">
              <h3>Details</h3>
              <span className="rule" />
            </div>
            <div className="field-grid">
              <Field label="Location">
                <input
                  className="inline-input"
                  defaultValue={app.location ?? ""}
                  placeholder="City"
                  onBlur={(event) =>
                    event.target.value !== (app.location ?? "") &&
                    onPatch({ location: event.target.value || null })
                  }
                />
              </Field>
              <Field label="Work mode">
                <select
                  className="inline-input"
                  defaultValue={app.work_mode ?? ""}
                  onChange={(event) =>
                    onPatch({ work_mode: (event.target.value || null) as Application["work_mode"] })
                  }
                >
                  <option value="">—</option>
                  <option value="Onsite">Onsite</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                </select>
              </Field>
              <Field label="Type">
                <select
                  className="inline-input"
                  defaultValue={app.employment_type ?? ""}
                  onChange={(event) =>
                    onPatch({
                      employment_type: (event.target.value || null) as Application["employment_type"],
                    })
                  }
                >
                  <option value="">—</option>
                  <option value="Internship">Internship</option>
                  <option value="Full-time">Full-time</option>
                </select>
              </Field>
              <Field label="Applied on">
                <input
                  className="inline-input"
                  type="date"
                  defaultValue={app.applied_on ?? ""}
                  onBlur={(event) =>
                    event.target.value !== (app.applied_on ?? "") &&
                    onPatch({ applied_on: event.target.value || null })
                  }
                />
              </Field>
              <Field label="Compensation">
                <input
                  className="inline-input"
                  defaultValue={app.compensation ?? ""}
                  placeholder="₹ / LPA"
                  onBlur={(event) =>
                    event.target.value !== (app.compensation ?? "") &&
                    onPatch({ compensation: event.target.value || null })
                  }
                />
              </Field>
              <Field label="Source">
                <input
                  className="inline-input"
                  defaultValue={app.source ?? ""}
                  placeholder="Campus portal, referral…"
                  onBlur={(event) =>
                    event.target.value !== (app.source ?? "") &&
                    onPatch({ source: event.target.value || null })
                  }
                />
              </Field>
              <div className="field span-2" style={{ gridColumn: "span 2" }}>
                <span className="field__label">Posting</span>
                <div className="field__value" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <input
                    className="inline-input"
                    defaultValue={app.link ?? ""}
                    placeholder="https://"
                    onBlur={(event) =>
                      event.target.value !== (app.link ?? "") &&
                      onPatch({ link: event.target.value || null })
                    }
                  />
                  {app.link ? (
                    <a
                      href={app.link}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="icon-btn"
                      aria-label="Open posting"
                    >
                      <IconExternal size={13} />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="section-head">
              <h3>Rounds</h3>
              <span className="rule" />
              <button type="button" className="btn btn--sm btn--ghost" onClick={() => setAdding((v) => !v)}>
                <IconPlus size={11} /> Add round
              </button>
            </div>

            <div className="timeline">
              {appRounds.length === 0 ? (
                <p style={{ fontSize: 12, color: "var(--ink-3)", margin: "2px 0 0" }}>
                  No rounds logged yet.
                </p>
              ) : (
                appRounds.map((round) => (
                  <div key={round.id} className="round" data-status={round.status}>
                    <span className="round__dot" aria-hidden />
                    <div>
                      <div className="round__name">{round.name}</div>
                      <div className="round__meta">
                        <span>{round.scheduled_at ? formatDateTime(round.scheduled_at) : "Unscheduled"}</span>
                        {round.mode ? <span>· {round.mode}</span> : null}
                        <span className="status-pill" data-status={round.status}>
                          {round.status}
                        </span>
                      </div>
                    </div>
                    <div className="round__actions">
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 24, height: 24 }}
                        aria-label="Mark cleared"
                        onClick={() =>
                          onPatchRound(round.id, {
                            status: round.status === "cleared" ? "scheduled" : "cleared",
                          })
                        }
                      >
                        <IconCheck size={12} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 24, height: 24 }}
                        aria-label="Mark rejected"
                        onClick={() =>
                          onPatchRound(round.id, {
                            status: round.status === "rejected" ? "scheduled" : "rejected",
                          })
                        }
                      >
                        <IconX size={12} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 24, height: 24 }}
                        aria-label="Delete round"
                        onClick={() => onDeleteRound(round.id)}
                      >
                        <IconTrash size={12} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {adding ? (
              <form
                className="round-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!roundName.trim()) return;
                  onAddRound({
                    name: roundName.trim(),
                    scheduled_at: roundWhen ? new Date(roundWhen).toISOString() : null,
                    mode: roundMode || null,
                  });
                  setRoundName("");
                  setRoundWhen("");
                  setAdding(false);
                }}
              >
                <input
                  className="input"
                  placeholder="Round name"
                  value={roundName}
                  onChange={(event) => setRoundName(event.target.value)}
                  autoFocus
                />
                <input
                  className="input"
                  type="datetime-local"
                  value={roundWhen}
                  onChange={(event) => setRoundWhen(event.target.value)}
                />
                <select
                  className="input"
                  value={roundMode}
                  onChange={(event) => setRoundMode(event.target.value)}
                >
                  <option>Video</option>
                  <option>Phone</option>
                  <option>Onsite</option>
                  <option>Test</option>
                  <option>Take-home</option>
                </select>
                <button type="submit" className="btn btn--primary btn--sm">
                  Add
                </button>
              </form>
            ) : null}
          </section>

          <section>
            <div className="section-head">
              <h3>Notes</h3>
              <span className="rule" />
              <span style={{ fontSize: 11, color: "var(--ink-3)" }}>saves on blur</span>
            </div>
            <textarea
              className="notes-area"
              value={notes}
              placeholder="Panel feedback, what to prepare, who to follow up with…"
              onChange={(event) => setNotes(event.target.value)}
              onBlur={() => {
                if (notes !== (app.notes ?? "")) onPatch({ notes: notes || null });
              }}
            />
          </section>

          <section>
            <div className="section-head">
              <h3>Danger zone</h3>
              <span className="rule" />
            </div>
            <button type="button" className="btn btn--sm btn--danger" onClick={onDelete}>
              <IconTrash size={12} /> Delete application
            </button>
          </section>
        </div>
      </aside>
    </>
  );
}
