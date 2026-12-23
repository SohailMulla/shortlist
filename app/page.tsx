import AppShell from "@/components/AppShell";
import { ensureSeeded } from "@/lib/seed";
import { getSessionId } from "@/lib/session";
import { getStore, storeBackend } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Page() {
  const sessionId = await getSessionId();
  const store = getStore();
  const workspace = await ensureSeeded(store, sessionId);

  return <AppShell initial={workspace} backend={storeBackend()} />;
}
