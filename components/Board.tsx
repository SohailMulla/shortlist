"use client";

import { useState } from "react";
import { STAGES, type Application, type Round, type Stage } from "@/lib/types";
import { initials, nextRound, relativeDay, urgency } from "@/lib/format";
import { IconArrowRight, IconClock, IconPlus } from "./icons";

type BoardProps = {
  applications: Application[];
  rounds: Round[];
  onOpen: (id: string) => void;
  onMove: (id: string, stage: Stage) => void;
  onAdd: (stage: Stage) => void;
};

export default function Board({ applications, rounds, onOpen, onMove, onAdd }: BoardProps) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);

  return (
    <div className="board">
      {STAGES.map((stage) => {
        const items = applications.filter((app) => app.stage === stage.id);
        return (
          <section
            key={stage.id}
            className="column"
            data-over={over === stage.id && dragging !== null}
            aria-label={`${stage.label} — ${items.length} applications`}
            onDragOver={(event) => {
              if (!dragging) return;
              event.preventDefault();
              setOver(stage.id);
            }}
            onDragLeave={() => setOver((current) => (current === stage.id ? null : current))}
            onDrop={(event) => {
              event.preventDefault();
              const id = event.dataTransfer.getData("text/plain") || dragging;
              if (id) onMove(id, stage.id);
              setDragging(null);
              setOver(null);
            }}
          >
            <header className="column__head">
              <span
                className="column__dot"
                style={{ background: `var(--stage-${stage.id})` }}
                aria-hidden
              />
              <span className="column__name">{stage.label}</span>
              <span className="column__count">{items.length}</span>
              <button
                type="button"
                className="icon-btn column__add"
                onClick={() => onAdd(stage.id)}
                aria-label={`Add application to ${stage.label}`}
                title={`Add application to ${stage.label}`}
                style={{ width: 22, height: 22 }}
              >
                <IconPlus size={12} />
              </button>
            </header>

            <div className="column__body">
              {items.map((app, index) => (
                <ApplicationCard
                  key={app.id}
                  app={app}
                  rounds={rounds}
                  index={index}
                  dragging={dragging === app.id}
                  onOpen={() => onOpen(app.id)}
                  onDragStart={() => setDragging(app.id)}
                  onDragEnd={() => {
                    setDragging(null);
                    setOver(null);
                  }}
                />
              ))}
              {items.length === 0 ? (
                <p className="column__empty">Drop an application here</p>
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ApplicationCard({
  app,
  rounds,
  index,
  dragging,
  onOpen,
  onDragStart,
  onDragEnd,
}: {
  app: Application;
  rounds: Round[];
  index: number;
  dragging: boolean;
  onOpen: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  const appRounds = rounds
    .filter((round) => round.application_id === app.id)
    .sort((a, b) => (a.scheduled_at ?? "").localeCompare(b.scheduled_at ?? ""));
  const upcoming = nextRound(rounds, app.id);
  const due = urgency(app.next_action_on);

  return (
    <article
      className="card"
      draggable
      data-dragging={dragging}
      style={{ animationDelay: `${Math.min(index, 8) * 22}ms` }}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", app.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${app.company}, ${app.role}. Open details.`}
    >
      <div className="card__top">
        <span className="mono" aria-hidden>
          {initials(app.company)}
        </span>
        <div className="card__names">
          <span className="card__company">{app.company}</span>
          <span className="card__role">{app.role}</span>
        </div>
        {appRounds.length > 1 ? (
          <span className="card__rounds" title={`${appRounds.length} interview rounds`}>
            {appRounds.map((round) => (
              <span key={round.id} className="pip" data-state={round.status} />
            ))}
          </span>
        ) : null}
      </div>

      <div className="card__meta">
        <span className="due" data-urgency={due}>
          <IconClock size={10} />
          {relativeDay(app.next_action_on)}
        </span>
        {app.location ? (
          <span className="card__place">
            {app.location}
            {app.work_mode ? ` · ${app.work_mode}` : ""}
          </span>
        ) : null}
      </div>

      {app.next_action ? (
        <div className="card__next">
          <IconArrowRight size={11} />
          <span>
            {app.next_action}
            {upcoming?.scheduled_at && !app.next_action.toLowerCase().includes(upcoming.name.toLowerCase())
              ? ` · ${upcoming.name}`
              : ""}
          </span>
        </div>
      ) : null}
    </article>
  );
}
