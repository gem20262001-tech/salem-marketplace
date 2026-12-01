import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireSalemAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/admin/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles").select("id, full_name, role").eq("id", user.id).single();

  if (profileError || profile?.role !== "admin") redirect("/admin/login?denied=1");
  return { supabase, user, profile };
}
