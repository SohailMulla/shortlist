import { cookies, headers } from "next/headers";

export const SESSION_COOKIE = "shortlist_sid";

/**
 * Every visitor gets an isolated workspace. The id is minted by middleware and
 * travels both as a request header (so the server can read it on the first
 * render) and as an http-only cookie (so it survives reloads).
 */
export async function getSessionId(): Promise<string> {
  const headerList = await headers();
  const fromHeader = headerList.get("x-sl-session");
  if (fromHeader) return fromHeader;

  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? "public-demo";
}
