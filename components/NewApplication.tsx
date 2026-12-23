"use client";

import { useEffect, useState } from "react";
import { STAGES, type ApplicationInput, type Stage } from "@/lib/types";
import { todayISO } from "@/lib/format";
import { IconX } from "./icons";

type NewApplicationProps = {
  onClose: () => void;
  onSubmit: (input: ApplicationInput) => Promise<{ ok: boolean; error?: string }>;
  initialStage?: Stage;
};

export default function NewApplication({ onClose, onSubmit, initialStage = "applied" }: NewApplicationProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    company: "",
    role: "",
    location: "",
    work_mode: "",
    employment_type: "Internship",
    stage: initialStage,
    source: "",
    applied_on: todayISO(),
    next_action: "",
    next_action_on: "",
    link: "",
    compensation: "",
    notes: "",
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <div className="modal-wrap" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="scrim" style={{ position: "fixed" }} onClick={onClose} aria-hidden />
      <div className="modal" role="dialog" aria-modal="true" aria-label="New application">
        <header className="modal__head">
          <div>
            <h2 className="modal__title">New application</h2>
            <p className="modal__sub">Only company and role are required. Everything else can wait.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <IconX />
          </button>
        </header>

        <form
          className="form"
          onSubmit={async (event) => {
            event.preventDefault();
            setSaving(true);
            setError(null);
            const result = await onSubmit({
              ...form,
              work_mode: (form.work_mode || null) as ApplicationInput["work_mode"],
              employment_type: (form.employment_type || null) as ApplicationInput["employment_type"],
              location: form.location || null,
              source: form.source || null,
              applied_on: form.applied_on || null,
              next_action: form.next_action || null,
              next_action_on: form.next_action_on || null,
              link: form.link || null,
              compensation: form.compensation || null,
              notes: form.notes || null,
            });
            setSaving(false);
            if (!result.ok) {
              setError(result.error ?? "Could not save");
              return;
            }
            onClose();
          }}
        >
          <div>
            <label className="label" htmlFor="company">
              Company
            </label>
            <input
              id="company"
              className="input"
              value={form.company}
              onChange={set("company")}
              placeholder="Vantia Systems"
              autoFocus
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="role">
              Role
            </label>
            <input
              id="role"
              className="input"
              value={form.role}
              onChange={set("role")}
              placeholder="Frontend Engineer Intern"
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="location">
              Location
            </label>
            <input id="location" className="input" value={form.location} onChange={set("location")} placeholder="Mumbai" />
          </div>
          <div>
            <label className="label" htmlFor="work_mode">
              Work mode
            </label>
            <select id="work_mode" className="input" value={form.work_mode} onChange={set("work_mode")}>
              <option value="">—</option>
              <option value="Onsite">Onsite</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          <div>
            <label className="label" htmlFor="employment_type">
              Type
            </label>
            <select id="employment_type" className="input" value={form.employment_type} onChange={set("employment_type")}>
              <option value="Internship">Internship</option>
              <option value="Full-time">Full-time</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="stage">
              Stage
            </label>
            <select id="stage" className="input" value={form.stage} onChange={set("stage")}>
              {STAGES.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="applied_on">
              Applied on
            </label>
            <input id="applied_on" className="input" type="date" value={form.applied_on} onChange={set("applied_on")} />
          </div>
          <div>
            <label className="label" htmlFor="source">
              Source
            </label>
            <input id="source" className="input" value={form.source} onChange={set("source")} placeholder="Campus portal" />
          </div>

          <div>
            <label className="label" htmlFor="next_action">
              Next step
            </label>
            <input
              id="next_action"
              className="input"
              value={form.next_action}
              onChange={set("next_action")}
              placeholder="Online assessment"
            />
          </div>
          <div>
            <label className="label" htmlFor="next_action_on">
              Due on
            </label>
            <input
              id="next_action_on"
              className="input"
              type="date"
              value={form.next_action_on}
              onChange={set("next_action_on")}
            />
          </div>

          <div>
            <label className="label" htmlFor="compensation">
              Compensation
            </label>
            <input
              id="compensation"
              className="input"
              value={form.compensation}
              onChange={set("compensation")}
              placeholder="₹40,000 / month"
            />
          </div>
          <div>
            <label className="label" htmlFor="link">
              Posting link
            </label>
            <input id="link" className="input" value={form.link} onChange={set("link")} placeholder="https://" />
          </div>

          <div className="span-2">
            <label className="label" htmlFor="notes">
              Notes
            </label>
            <textarea id="notes" className="input" value={form.notes} onChange={set("notes")} rows={2} />
          </div>

          <div className="form__foot">
            {error ? <span className="form__error">{error}</span> : <span className="form__hint">Saved to your workspace.</span>}
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? "Adding…" : "Add application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
