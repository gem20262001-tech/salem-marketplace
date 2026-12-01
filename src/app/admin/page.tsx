import Link from "next/link";
import { Activity, ArrowUpRight, Boxes, Building2, CreditCard, Headset, Package, Settings2, ShieldCheck, Truck, Users, Wallet } from "lucide-react";
import { requireSalemAdmin } from "@/lib/salem-admin";
import { signOutAdmin } from "./actions";

export const dynamic = "force-dynamic";

const modules = [
  { href:"/admin/stores", label:"Дүкендер", en:"PARTNER STORES", icon:Building2 },
  { href:"/admin/products", label:"Өнімдер", en:"PRODUCT CATALOG", icon:Package },
  { href:"/admin/categories", label:"Санаттар", en:"MARKETPLACE CATEGORIES", icon:Boxes },
  { href:"/admin/orders", label:"Тапсырыстар", en:"ORDER MANAGEMENT", icon:Boxes },
  { href:"/admin/customers", label:"Клиенттер", en:"CUSTOMER ACCOUNTS", icon:Users },
  { href:"/admin/payments", label:"Төлемдер", en:"PAYMENT RECORDS", icon:Wallet },
  { href:"/admin/delivery", label:"Жеткізу", en:"DELIVERY OPERATIONS", icon:Truck },
  { href:"/admin/subscriptions", label:"Жазылымдар", en:"STORE SUBSCRIPTIONS", icon:CreditCard },
  { href:"/admin/support", label:"Қолдау орталығы", en:"SUPPORT DESK", icon:Headset },
  { href:"/admin/staff", label:"Команда", en:"STAFF & ACCESS", icon:ShieldCheck },
  { href:"/admin/reports", label:"Есептер", en:"BUSINESS REPORTS", icon:Activity },
  { href:"/admin/settings", label:"Баптаулар", en:"PLATFORM SETTINGS", icon:Settings2 }
];

async function count(supabase: Awaited<ReturnType<typeof requireSalemAdmin>>["supabase"], table: string) {
  const { count, error } = await supabase.from(table).select("*", {count:"exact",head:true});
  return error ? null : (count ?? 0);
}

export default async function AdminDashboard() {
  const { supabase, profile, user } = await requireSalemAdmin();
  const [stores, products, orders, customersResult, pendingStores, paidOrders, support] = await Promise.all([
    count(supabase,"stores"), count(supabase,"products"), count(supabase,"orders"), supabase.from("profiles").select("*",{count:"exact",head:true}).eq("role","customer"),
    supabase.from("stores").select("*",{count:"exact",head:true}).eq("status","pending"),
    supabase.from("orders").select("*",{count:"exact",head:true}).eq("status","paid"),
    supabase.from("support_conversations").select("*",{count:"exact",head:true}).in("status",["open","waiting"])
  ]);
  const cards = [
    {label:"Дүкендер",value:stores,icon:Building2,sub:"Барлық серіктестер"},
    {label:"Өнімдер",value:products,icon:Package,sub:"Каталогтағы жазбалар"},
    {label:"Тапсырыстар",value:orders,icon:Boxes,sub:"Барлық тапсырыс"},
    {label:"Клиенттер",value:customersResult.count ?? 0,icon:Users,sub:"Тіркелген клиент аккаунттары"}
  ];
  return <div className="admin-app">
    <aside className="admin-sidebar">
      <Link href="/admin" className="admin-logo"><span>S</span><b>SALEM<small>ADMIN CONSOLE</small></b></Link>
      <div className="admin-side-label">БАСҚАРУ</div>
      <Link href="/admin" className="admin-side-link active"><Activity size={17}/> Шолу</Link>
      {modules.map(m=><Link key={m.href} href={m.href} className="admin-side-link"><m.icon size={17}/>{m.label}</Link>)}
      <div className="admin-sidebar-bottom"><span className="admin-secure-dot"/> Қауіпсіз қосылым <small>Founder workspace</small></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-eyebrow">SALEM / CONTROL CENTER</span><h1>Басқару панелі</h1></div><div className="admin-user"><span className="admin-avatar">{(profile.full_name || user.email || "A").slice(0,1).toUpperCase()}</span><span><b>{profile.full_name || "Founder"}</b><small>{user.email}</small></span><form action={signOutAdmin}><button className="admin-signout">Шығу</button></form></div></header>
      <section className="admin-welcome"><div><span>FOUNDER OVERVIEW</span><h2>Қош келдің, {profile.full_name || "Founder"}.</h2><p>SALEM marketplace операцияларының нақты жағдайы.</p></div><div className="admin-date-pill"><span className="admin-secure-dot"/> LIVE DATABASE</div></section>
      <section className="admin-stat-grid">{cards.map(c=><article className="admin-stat-card" key={c.label}><div className="admin-stat-top"><span>{c.label}</span><c.icon size={18}/></div><strong>{c.value === null ? "—" : c.value.toLocaleString("en-US")}</strong><small>{c.sub}</small></article>)}</section>
      <section className="admin-insight-grid">
        <article className="admin-panel"><div className="admin-panel-head"><div><span className="admin-eyebrow">NEEDS ATTENTION</span><h3>Операциялық кезек</h3></div><span className="admin-panel-icon"><Activity size={18}/></span></div>
          <div className="admin-queue-row"><span className="admin-queue-icon amber"><Building2 size={17}/></span><div><b>Тексеруді күткен дүкендер</b><small>Серіктес өтінімдері</small></div><strong>{pendingStores.count ?? "—"}</strong><Link href="/admin/stores"><ArrowUpRight size={16}/></Link></div>
          <div className="admin-queue-row"><span className="admin-queue-icon blue"><Headset size={17}/></span><div><b>Ашық қолдау сұраулары</b><small>Жауап күтуде</small></div><strong>{support.count ?? "—"}</strong><Link href="/admin/support"><ArrowUpRight size={16}/></Link></div>
          <div className="admin-queue-row"><span className="admin-queue-icon green"><Wallet size={17}/></span><div><b>Төленген тапсырыстар</b><small>Төлемі расталған</small></div><strong>{paidOrders.count ?? "—"}</strong><Link href="/admin/orders"><ArrowUpRight size={16}/></Link></div>
        </article>
        <article className="admin-panel admin-platform-panel"><span className="admin-eyebrow">PLATFORM STATUS</span><h3>Жүйе жағдайы</h3><div className="admin-status-line"><span className="admin-status-check"/> Supabase дерекқоры <b>Қосылған</b></div><div className="admin-status-line"><span className="admin-status-check"/> Әкімші сессиясы <b>Қорғалған</b></div><div className="admin-status-line"><span className="admin-status-warn"/> Төлем шлюзі <b>Қосылмаған</b></div><div className="admin-status-line"><span className="admin-status-warn"/> Жеткізу API <b>Қосылмаған</b></div><p>Төлем және жеткізу провайдерлері расталмайынша нақты операция орындалмайды.</p></article>
      </section>
      <section className="admin-module-section"><div className="admin-section-title"><div><span className="admin-eyebrow">WORKSPACES</span><h3>Барлық бөлімдер</h3></div><span>12 MODULES</span></div><div className="admin-module-grid">{modules.map(m=><Link key={m.href} href={m.href} className="admin-module-card"><span><m.icon size={19}/></span><b>{m.label}</b><small>{m.en}</small><ArrowUpRight size={15}/></Link>)}</div></section>
      <footer className="admin-footer">SALEM ADMIN · PRIVATE FOUNDER WORKSPACE <span>Version 0.2 · Live data only</span></footer>
    </main>
  </div>;
}
