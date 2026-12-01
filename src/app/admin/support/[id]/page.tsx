import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSalemAdmin } from "@/lib/salem-admin";
import { sendSupportReply } from "../../actions";

export const dynamic = "force-dynamic";

export default async function SupportConversationPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const {supabase,user}=await requireSalemAdmin();
  const {data:conversation,error}=await supabase.from("support_conversations").select("*").eq("id",id).single();
  if(error || !conversation) notFound();
  const {data:messages}=await supabase.from("support_messages").select("*").eq("conversation_id",id).order("created_at",{ascending:true});
  const senderIds=[...new Set((messages ?? []).map(m=>m.sender_id))];
  const {data:senders}=senderIds.length ? await supabase.from("profiles").select("id,full_name,role").in("id",senderIds) : {data:[]};
  const names=new Map((senders ?? []).map(p=>[p.id,p.full_name || p.role]));
  return <div className="admin-app"><aside className="admin-sidebar"><Link href="/admin" className="admin-logo"><span>S</span><b>SALEM<small>ADMIN CONSOLE</small></b></Link><Link href="/admin/support" className="admin-side-link">← Қолдау тізіміне қайту</Link></aside><main className="admin-main"><header className="admin-topbar"><div><span className="admin-eyebrow">SALEM / SUPPORT DESK</span><h1>Клиентпен сөйлесу</h1></div><span className="admin-record-count">{conversation.status.toUpperCase()}</span></header><section className="admin-data-wrap"><div className="admin-data-heading"><div><span className="admin-eyebrow">CONVERSATION</span><h2>{conversation.subject}</h2><p>Өтініш ID: {id}</p></div></div><div className="admin-chat-thread">{(messages ?? []).length===0?<div className="admin-data-empty">Бұл сұхбатта әзірге хабарлама жоқ.</div>:(messages ?? []).map(message=><article key={message.id} className={message.sender_id===user.id?"admin-chat-message own":"admin-chat-message"}><div><b>{message.sender_id===user.id?"SALEM Support":names.get(message.sender_id) || "Клиент"}</b><time>{new Date(message.created_at).toLocaleString("kk-KZ")}</time></div><p>{message.body}</p></article>)}</div><form action={sendSupportReply} className="admin-chat-reply"><input type="hidden" name="conversation_id" value={id}/><label htmlFor="support-reply">Жауап жазу</label><textarea id="support-reply" name="body" required minLength={1} maxLength={5000} placeholder="Клиентке жауап..." rows={4}/><button type="submit">Жауапты жіберу</button></form></section></main></div>;
}
