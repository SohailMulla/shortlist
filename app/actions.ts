"use server";

import { revalidatePath } from "next/cache";
import { getSessionId } from "@/lib/session";
import { getStore } from "@/lib/store";
import { seedWorkspace } from "@/lib/seed";
import {
  isStage,
  type Application,
  type ApplicationPatch,
  type Round,
  type Workspace,
} from "@/lib/types";

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

function text(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function fail(error: unknown): { ok: false; error: string } {
  return { ok: false, error: error instanceof Error ? error.message : "Something went wrong" };
}

export async function createApplicationAction(
  input: Record<string, unknown>,
): Promise<ActionResult<Application>> {
  try {
    const sessionId = await getSessionId();
    const company = text(input.company);
    const role = text(input.role);
    if (!company) return { ok: false, error: "Company is required" };
    if (!role) return { ok: false, error: "Role is required" };

    const application = await getStore().createApplication(sessionId, {
      company,
      role,
      location: text(input.location),
      work_mode: (text(input.work_mode) as Application["work_mode"]) ?? null,
      employment_type: (text(input.employment_type) as Application["employment_type"]) ?? null,
      stage: isStage(input.stage) ? input.stage : "applied",
      source: text(input.source),
      applied_on: text(input.applied_on),
      next_action: text(input.next_action),
      next_action_on: text(input.next_action_on),
      link: text(input.link),
      compensation: text(input.compensation),
      notes: text(input.notes),
    });

    revalidatePath("/");
    return { ok: true, data: application };
  } catch (error) {
    return fail(error);
  }
}

export async function updateApplicationAction(
  id: string,
  patch: Record<string, unknown>,
): Promise<ActionResult<Application>> {
  try {
    const sessionId = await getSessionId();
    const clean: ApplicationPatch = {};

    if ("company" in patch) {
      const company = text(patch.company);
      if (!company) return { ok: false, error: "Company cannot be empty" };
      clean.company = company;
    }
    if ("role" in patch) {
      const role = text(patch.role);
      if (!role) return { ok: false, error: "Role cannot be empty" };
      clean.role = role;
    }
    if ("stage" in patch) {
      if (!isStage(patch.stage)) return { ok: false, error: "Unknown stage" };
      clean.stage = patch.stage;
    }
    for (const key of [
      "location",
      "work_mode",
      "employment_type",
      "source",
      "applied_on",
      "next_action",
      "next_action_on",
      "link",
      "compensation",
      "notes",
    ] as const) {
      if (key in patch) clean[key] = text(patch[key]) as never;
    }

    const updated = await getStore().updateApplication(sessionId, id, clean);
    if (!updated) return { ok: false, error: "Application not found" };

    revalidatePath("/");
    return { ok: true, data: updated };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteApplicationAction(id: string): Promise<ActionResult<string>> {
  try {
    const sessionId = await getSessionId();
    await getStore().deleteApplication(sessionId, id);
    revalidatePath("/");
    return { ok: true, data: id };
  } catch (error) {
    return fail(error);
  }
}

export async function createRoundAction(
  applicationId: string,
  input: Record<string, unknown>,
): Promise<ActionResult<Round>> {
  try {
    const sessionId = await getSessionId();
    const name = text(input.name);
    if (!name) return { ok: false, error: "Round name is required" };

    const status = text(input.status);
    const round = await getStore().createRound(sessionId, {
      application_id: applicationId,
      name,
      scheduled_at: text(input.scheduled_at),
      mode: text(input.mode),
      status:
        status === "cleared" || status === "rejected" || status === "pending" ? status : "scheduled",
      notes: text(input.notes),
    });

    revalidatePath("/");
    return { ok: true, data: round };
  } catch (error) {
    return fail(error);
  }
}

export async function updateRoundAction(
  id: string,
  patch: Record<string, unknown>,
): Promise<ActionResult<Round>> {
  try {
    const sessionId = await getSessionId();
    const clean: Record<string, unknown> = {};
    if ("status" in patch) {
      const status = text(patch.status);
      if (status !== "scheduled" && status !== "cleared" && status !== "rejected" && status !== "pending") {
        return { ok: false, error: "Unknown round status" };
      }
      clean.status = status;
    }
    if ("name" in patch) clean.name = text(patch.name);
    if ("scheduled_at" in patch) clean.scheduled_at = text(patch.scheduled_at);
    if ("mode" in patch) clean.mode = text(patch.mode);
    if ("notes" in patch) clean.notes = text(patch.notes);

    const updated = await getStore().updateRound(sessionId, id, clean);
    if (!updated) return { ok: false, error: "Round not found" };

    revalidatePath("/");
    return { ok: true, data: updated };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteRoundAction(id: string): Promise<ActionResult<string>> {
  try {
    const sessionId = await getSessionId();
    await getStore().deleteRound(sessionId, id);
    revalidatePath("/");
    return { ok: true, data: id };
  } catch (error) {
    return fail(error);
  }
}

export async function resetDemoAction(): Promise<ActionResult<Workspace>> {
  try {
    const sessionId = await getSessionId();
    const store = getStore();
    await store.clear(sessionId);
    const workspace = await seedWorkspace(store, sessionId);
    revalidatePath("/");
    return { ok: true, data: workspace };
  } catch (error) {
    return fail(error);
  }
}
