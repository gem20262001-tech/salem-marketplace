import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSalemAdmin } from "@/lib/salem-admin";
import { updateAdminRecord, createCategory, toggleCategoryActive, saveMarketplaceSetting } from "../actions";

export const dynamic = "force-dynamic";

const views: Record<string,{title:string;table:string;columns:string[];description:string}> = {
  stores:{title:"Дүкендер",table:"stores",columns:["name","legal_name","bin","contact_email","contact_phone","status","created_at"],description:"Серіктес дүкендер мен олардың тексеру мәртебесі."},
  products:{title:"Өнімдер",table:"products",columns:["title_kk","sku","price_kzt","stock_quantity","category_slug","status","created_at"],description:"Каталогтағы тауарлар, бағалар және қор қалдығы."},
  orders:{title:"Тапсырыстар",table:"orders",columns:["id","customer_id","status","total_kzt","delivery_provider","payment_provider","created_at"],description:"Тапсырыс ағыны және орындалу мәртебесі."},
  customers:{title:"Клиенттер",table:"profiles",columns:["full_name","phone","preferred_locale","role","created_at"],description:"SALEM платформасында тіркелген клиент аккаунттары."},
  payments:{title:"Төлемдер",table:"payment_transactions",columns:["order_id","provider","amount_kzt","currency","status","provider_reference","created_at"],description:"Төлем провайдерлерінен келетін транзакция жазбалары."},
  delivery:{title:"Жеткізу",table:"delivery_shipments",columns:["order_id","provider","tracking_code","status","cost_kzt","tracking_url","created_at"],description:"Жеткізу тапсырмалары мен трекинг деректері."},
  subscriptions:{title:"Жазылымдар",table:"store_subscriptions",columns:["store_id","plan_code","status","price_kzt","billing_period","current_period_end","created_at"],description:"Серіктес дүкендердің тарифтері мен жазылымдары."},
  support:{title:"Қолдау орталығы",table:"support_conversations",columns:["subject","customer_id","assigned_operator_id","status","order_id","created_at"],description:"Клиент өтініштері мен операторларға бөлінген сұраулар."},
  categories:{title:"Санаттар",table:"marketplace_categories",columns:["slug","name_kk","name_ru","name_en","is_active","sort_order","created_at"],description:"Marketplace каталогының негізгі санаттары."},
  staff:{title:"Команда және қолжетімділік",table:"profiles",columns:["full_name","phone","role","created_at"],description:"Әкімші және оператор аккаунттары. Рөлдерді өзгерту әзірге тек қорғалған серверлік рәсіммен жасалады."},
  audit:{title:"Әрекеттер журналы",table:"admin_audit_logs",columns:["actor_id","action","entity_type","entity_id","details","created_at"],description:"Әкімшілік операциялардың аудит журналы."},
  settings:{title:"Платформа баптаулары",table:"marketplace_settings",columns:["key","value","updated_by","updated_at"],description:"SALEM жүйесінің орталық конфигурациясы."},
  reports:{title:"Бизнес есептері",table:"orders",columns:["status","total_kzt","created_at"],description:"Тапсырыстар бойынша бастапқы есеп деректері."}
};

function display(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default async function AdminSectionPage({params}:{params:Promise<{section:string}>}) {
  const {section}=await params;
  const view=views[section];
  if(!view) notFound();
  const {supabase}=await requireSalemAdmin();
  const orderColumn = section === "settings" ? "updated_at" : "created_at";
  let request=supabase.from(view.table).select("*").order(orderColumn,{ascending:false}).limit(100);
  if(section==="customers") request=request.eq("role","customer");
  if(section==="staff") request=request.in("role",["admin","operator","seller"]);
  const {data,error}=await request;
  const rows=(data ?? []) as Record<string,unknown>[];
  const actionable = ["stores","products","orders","support","subscriptions","delivery"].includes(section);
  const statuses: Record<string,string[]> = {stores:["pending","approved","rejected","suspended"],products:["draft","active","archived"],orders:["processing","shipped","delivered","cancelled"],support:["open","waiting","resolved","closed"],subscriptions:["trialing","active","past_due","cancelled","expired"],delivery:["pending","quoted","booked","picked_up","in_transit","delivered","failed","cancelled"]};
  return <div className="admin-app"><aside className="admin-sidebar"><Link href="/admin" className="admin-logo"><span>S</span><b>SALEM<small>ADMIN CONSOLE</small></b></Link><div className="admin-side-label">PRIVATE WORKSPACE</div><Link href="/admin" className="admin-side-link">← Шолуға қайту</Link></aside><main className="admin-main"><header className="admin-topbar"><div><span className="admin-eyebrow">SALEM / MANAGEMENT</span><h1>{view.title}</h1></div><Link href="/admin" className="admin-back">Басқару панелі ↗</Link></header><section className="admin-data-wrap"><div className="admin-data-heading"><div><span className="admin-eyebrow">{section.toUpperCase()} MANAGEMENT</span><h2>{view.title}</h2><p>{view.description}</p></div><span className="admin-record-count">{rows.length} жазба · соңғы 100</span></div>
    {section==="categories" && <form action={createCategory} className="admin-create-form"><b>Жаңа санат қосу</b><input name="slug" required placeholder="slug: electronics"/><input name="name_kk" required placeholder="Қазақша атауы"/><input name="name_ru" required placeholder="Название на русском"/><input name="name_en" required placeholder="English name"/><button type="submit">Санат құру</button></form>}
    {section==="settings" && <form action={saveMarketplaceSetting} className="admin-create-form"><b>Жүйе баптауын сақтау</b><input name="key" required placeholder="checkout.enabled"/><input name="value" required placeholder={'true немесе {"value": 1}'} /><button type="submit">Сақтау</button></form>}
    {error ? <div className="admin-data-empty"><b>Деректерді жүктеу мүмкін болмады</b>{error.message}</div> : rows.length===0 ? <div className="admin-data-empty"><b>Әзірге жазбалар жоқ</b>Нақты деректер қосылғанда осы бөлім автоматты түрде толтырылады. Жалған тест деректері көрсетілмейді.</div> : <div className="admin-table-shell"><table className="admin-data-table"><thead><tr>{view.columns.map(c=><th key={c}>{c.replaceAll("_"," ").toUpperCase()}</th>)}{actionable && <th>ӘРЕКЕТ</th>}{section==="categories" && <th>КӨРІНУІ</th>}</tr></thead><tbody>{rows.map((row,i)=><tr key={String(row.id ?? row.key ?? i)}>{view.columns.map(c=><td key={c} title={display(row[c])}>{section==="support" && c==="subject" ? <Link href={`/admin/support/${String(row.id)}`}>{display(row[c])}</Link> : display(row[c])}</td>)}{actionable && <td><form action={updateAdminRecord} className="admin-status-form"><input type="hidden" name="section" value={section}/><input type="hidden" name="id" value={String(row.id ?? "")}/><select name="status" defaultValue={String(row.status ?? "")}>{(statuses[section] ?? []).map(s=><option key={s} value={s}>{s}</option>)}</select><button type="submit">Сақтау</button></form></td>}{section==="categories" && <td><form action={toggleCategoryActive} className="admin-status-form"><input type="hidden" name="id" value={String(row.id)}/><input type="hidden" name="next" value={String(!row.is_active)}/><button type="submit">{row.is_active ? "Жасыру" : "Қосу"}</button></form></td>}</tr>)}</tbody></table></div>}</section><footer className="admin-footer">SALEM ADMIN · RESTRICTED DATA ACCESS<span>Source: SALEM Supabase</span></footer></main></div>;
}
