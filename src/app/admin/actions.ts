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

export async function sendSupportReply(formData: FormData) {
  const { supabase, user } = await requireSalemAdmin();
  const conversationId=String(formData.get("conversation_id") ?? "");
  const body=String(formData.get("body") ?? "").trim();
  if (!conversationId || body.length < 1 || body.length > 5000) throw new Error("Хабарлама 1–5000 таңба болуы керек.");
  const { error }=await supabase.from("support_messages").insert({
    conversation_id:conversationId,
    sender_id:user.id,
    body
  });
  if(error) throw new Error(error.message);
  await supabase.from("support_conversations").update({status:"waiting",updated_at:new Date().toISOString()}).eq("id",conversationId);
  await supabase.from("admin_audit_logs").insert({
    actor_id:user.id,
    action:"support_reply_sent",
    entity_type:"support_conversations",
    entity_id:conversationId,
    details:{message_length:body.length}
  });
  revalidatePath(`/admin/support/${conversationId}`);
  revalidatePath("/admin/support");
}

export async function createCategory(formData: FormData) {
  const {supabase,user}=await requireSalemAdmin();
  const slug=String(formData.get("slug") ?? "").trim().toLowerCase().replace(/[^a-z0-9-]/g,"-");
  const name_kk=String(formData.get("name_kk") ?? "").trim();
  const name_ru=String(formData.get("name_ru") ?? "").trim();
  const name_en=String(formData.get("name_en") ?? "").trim();
  if(!slug || !name_kk || !name_ru || !name_en) throw new Error("Санаттың барлық атауын толтырыңыз.");
  const {data,error}=await supabase.from("marketplace_categories").insert({slug,name_kk,name_ru,name_en}).select("id").single();
  if(error || !data) throw new Error(error?.message ?? "Санат сақталмады.");
  await supabase.from("admin_audit_logs").insert({actor_id:user.id,action:"category_created",entity_type:"marketplace_categories",entity_id:data.id,details:{slug}});
  revalidatePath("/admin/categories");
}

export async function toggleCategoryActive(formData: FormData) {
  const {supabase,user}=await requireSalemAdmin();
  const id=String(formData.get("id") ?? "");
  const next=String(formData.get("next") ?? "")==="true";
  if(!id) throw new Error("Санат ID жоқ.");
  const {data,error}=await supabase.from("marketplace_categories").update({is_active:next}).eq("id",id).select("id").single();
  if(error || !data) throw new Error(error?.message ?? "Санат өзгертілмеді.");
  await supabase.from("admin_audit_logs").insert({actor_id:user.id,action:"category_visibility_changed",entity_type:"marketplace_categories",entity_id:id,details:{is_active:next}});
  revalidatePath("/admin/categories");
}

export async function saveMarketplaceSetting(formData: FormData) {
  const {supabase,user}=await requireSalemAdmin();
  const key=String(formData.get("key") ?? "").trim();
  const raw=String(formData.get("value") ?? "").trim();
  if(!/^[a-z0-9_.-]{2,80}$/.test(key) || !raw) throw new Error("Баптау кілті немесе мәні жарамсыз.");
  let value: unknown;
  try { value=JSON.parse(raw); } catch { throw new Error("Мәні жарамды JSON болуы керек."); }
  const {error}=await supabase.from("marketplace_settings").upsert({key,value,updated_by:user.id,updated_at:new Date().toISOString()});
  if(error) throw new Error(error.message);
  await supabase.from("admin_audit_logs").insert({actor_id:user.id,action:"setting_saved",entity_type:"marketplace_settings",details:{key}});
  revalidatePath("/admin/settings");
}
