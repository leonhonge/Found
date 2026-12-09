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

  // 1. Attempt to synchronize the profile.
  // We use upsert to ensure the profile exists. If it fails (e.g. RLS INSERT policy),
  // we proceed to the SELECT phase to see if the profile already exists.
  await supabase
    .from("users")
    .upsert({ id: session.user.id, username }, { onConflict: "id" });

  // 2. Fetch the profile to verify permissions.
  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("id, is_admin")
    .eq("id", session.user.id)
    .maybeSingle();

  if (profileError) throw profileError;

  // 3. Handle authorization based on profile existence and role.
  if (!profile) {
    // If no profile exists and we're trying to be an admin, deny access.
    if (role === "admin") return "admin";
    // For students, if the email is valid, we allow access even if the profile row is missing.
    return "allowed";
  }

  // If trying to access admin portal but not an admin, deny access.
  if (role === "admin" && !profile.is_admin) return "admin";

  return "allowed";
}
