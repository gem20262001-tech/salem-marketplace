"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSalemAdmin } from "@/lib/salem-admin";

const allowed: Record<string,string[]> = {
  stores:["pending","approved","rejected","suspended"],
  products:["draft","active","archived"],
  orders:["processing","shipped","delivered","cancelled"],
  support_conversations:["open","waiting","resolved","closed"],
  store_subscriptions:["trialing","active","past_due","cancelled","expired"],
  delivery_shipments:["pending","quoted","booked","picked_up","in_transit","delivered","failed","cancelled"]
};

export async function updateAdminRecord(formData: FormData) {
  const { supabase, user } = await requireSalemAdmin();
  const section=String(formData.get("section") ?? "");
  const id=String(formData.get("id") ?? "");
  const status=String(formData.get("status") ?? "");
  const table=section==="support" ? "support_conversations" : section==="subscriptions" ? "store_subscriptions" : section==="delivery" ? "delivery_shipments" : section;
  if (!id || !allowed[table] || !allowed[table].includes(status)) throw new Error("Бұл әкімшілік өзгеріске рұқсат жоқ.");

  if (table === "orders") {
    const { data: current } = await supabase.from("orders").select("status").eq("id", id).single();
    const transitions: Record<string,string[]> = { pending_payment:["cancelled"], paid:["processing","cancelled"], processing:["shipped","cancelled"], shipped:["delivered"], delivered:[], cancelled:[], refunded:[] };
    if (!current || !(transitions[String(current.status)] ?? []).includes(status)) throw new Error("Тапсырыс мәртебесін бұл кезеңге өзгертуге болмайды.");
  }
  const changes = table === "store_subscriptions" ? { status } : { status, updated_at: new Date().toISOString() };
  const { data, error }=await supabase.from(table).update(changes).eq("id",id).select("id").single();
  if(error || !data) throw new Error(error?.message ?? "Жазба жаңартылмады.");

  await supabase.from("admin_audit_logs").insert({
    actor_id:user.id,
    action:"status_changed",
    entity_type:table,
    entity_id:id,
    details:{status}
  });
  revalidatePath("/admin");
  revalidatePath(`/admin/${section}`);
}

export async function signOutAdmin() {
  const {supabase}=await requireSalemAdmin();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
