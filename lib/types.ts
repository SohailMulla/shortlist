export const STAGES = [
  { id: "applied", label: "Applied", hint: "Sent, waiting to hear back" },
  { id: "shortlisted", label: "Shortlisted", hint: "Through the first screen" },
  { id: "interview", label: "Interview", hint: "In the round loop" },
  { id: "offer", label: "Offer", hint: "Offer in hand" },
  { id: "rejected", label: "Rejected", hint: "Closed" },
] as const;

export type Stage = (typeof STAGES)[number]["id"];

export const STAGE_IDS: Stage[] = STAGES.map((s) => s.id);

export type WorkMode = "Onsite" | "Hybrid" | "Remote";
export type EmploymentType = "Internship" | "Full-time";
export type RoundStatus = "scheduled" | "cleared" | "rejected" | "pending";

export type Application = {
  id: string;
  company: string;
  role: string;
  location: string | null;
  work_mode: WorkMode | null;
  employment_type: EmploymentType | null;
  stage: Stage;
  source: string | null;
  applied_on: string | null;
  next_action: string | null;
  next_action_on: string | null;
  link: string | null;
  compensation: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Round = {
  id: string;
  application_id: string;
  name: string;
  scheduled_at: string | null;
  mode: string | null;
  status: RoundStatus;
  notes: string | null;
};

export type ApplicationInput = Omit<Application, "id" | "created_at" | "updated_at">;
export type ApplicationPatch = Partial<ApplicationInput>;
export type RoundInput = Omit<Round, "id">;
export type Workspace = { applications: Application[]; rounds: Round[] };

export function isStage(value: unknown): value is Stage {
  return typeof value === "string" && (STAGE_IDS as string[]).includes(value);
}
