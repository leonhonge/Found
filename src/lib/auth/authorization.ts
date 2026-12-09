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

  // 1. Fetch the profile to verify permissions and check if synchronization is needed.
  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("id, username, is_admin")
    .eq("id", session.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Found: Error fetching user profile:", profileError.message);
    throw profileError;
  }

  // 2. Synchronize the profile if it doesn't exist or if the username has changed.
  if (!profile) {
    // Attempt to create the profile with default limits.
    const { error: insertError } = await supabase
      .from("users")
      .insert({ 
        id: session.user.id, 
        username, 
        is_admin: false,
        max_requests_per_week: 5,
        max_claims_per_week: 2
      });
    
    if (insertError) {
      console.error("Found: Failed to create user profile in database:", insertError.message);
      // We don't throw here for students to allow portal entry, but for admins we must deny.
      if (role === "admin") return "admin";
      return "allowed";
    }
  } else if (profile.username !== username) {
    // Update the username if it has changed since the last login.
    const { error: updateError } = await supabase
      .from("users")
      .update({ username })
      .eq("id", session.user.id);
    
    if (updateError) {
      console.error("Found: Failed to update username in database:", updateError.message);
    }
  }

  // 3. Handle authorization based on profile existence and role.
  const finalProfile = profile || { id: session.user.id, is_admin: false };

  // If trying to access admin portal but not an admin, deny access.
  if (role === "admin" && !finalProfile.is_admin) return "admin";

  return "allowed";
}
