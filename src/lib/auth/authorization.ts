import { supabase } from "@/lib/supabase/client";

export type PortalRole = "student" | "admin";
export type AccessResult = "allowed" | "signed-out" | "domain" | "admin";

export function isUmichEmail(email: string | undefined): email is string {
  if (!email) return false;
  const atIndex = email.lastIndexOf("@");
  return atIndex > 0 && email.slice(atIndex + 1).toLowerCase() === "umich.edu";
}

export async function getPortalAccess(role: PortalRole): Promise<AccessResult> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  const session = sessionData.session;
  if (!session) return "signed-out";

  const email = session.user.email;
  if (!isUmichEmail(email)) {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return "domain";
  }

  const username = email.slice(0, email.lastIndexOf("@")).toLowerCase();
  const { error: upsertError } = await supabase
    .from("users")
    .upsert(
      { id: session.user.id, username },
      { onConflict: "id", ignoreDuplicates: true }
    );

  if (upsertError) throw upsertError;

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("id, username, is_admin")
    .eq("id", session.user.id)
    .maybeSingle();

  if (profileError) throw profileError;
  if (!profile) throw new Error("Unable to read the signed-in user's profile from public.users.");

  if (role === "admin" && !profile.is_admin) return "admin";
  return "allowed";
}
