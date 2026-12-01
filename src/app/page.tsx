"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight, BadgeCheck, ChevronDown, Headphones, Heart, Menu,
  Package, Search, ShieldCheck, ShoppingBag, Store, Truck
} from "lucide-react";

type Locale = "kk" | "ru" | "en";

const copy = {
  kk: {
    promo: "SALEM — сауданың жаңа деңгейі",
    search: "Тауарларды, брендтер мен дүкендерді іздеу",
    categories: "Санаттар", stores: "Дүкендер", deals: "Ұсыныстар",
    support: "Қолдау", signIn: "Кіру", heroEyebrow: "БІР ПЛАТФОРМА. СЕНІМДІ ДҮКЕНДЕР.",
    heroTitle: "Қалағаныңыз — бір жерде.", heroText: "Қазақстандағы ресми дүкендер мен брендтерді бір платформадан табыңыз.",
    explore: "Санаттарды қарау", partner: "Сатушы болу", trust: "Тек тексерілген серіктестер", delivery: "Қазақстан бойынша жеткізу", help: "Сатып алушыны қолдау",
    popular: "Санаттар бойынша іздеңіз", popularText: "Керек дүниеңізді өзіңізге ыңғайлы санаттан бастаңыз.",
    electronics: "Электроника", home: "Үй және тұрмыс", fashion: "Киім және аксессуарлар", beauty: "Сұлулық және күтім", sports: "Спорт және демалыс", kids: "Балаларға арналған",
    storesTitle: "Сенімді дүкендерден сатып алыңыз", storesText: "SALEM серіктес дүкендері қосылған сайын каталог осы жерде жаңартылады.",
    emptyTitle: "Каталог дайындалуда", emptyText: "Қазір серіктес дүкендерді қосып жатырмыз. Жақында мұнда нақты тауарлар пайда болады.",
    become: "Дүкеніңізді қосыңыз", footer: "Сауда жаңа деңгейде.", cart: "Себет", account: "Аккаунт"
  },
  ru: {
    promo: "SALEM — новый уровень торговли",
    search: "Поиск товаров, брендов и магазинов",
    categories: "Категории", stores: "Магазины", deals: "Предложения",
    support: "Поддержка", signIn: "Войти", heroEyebrow: "ОДНА ПЛАТФОРМА. ПРОВЕРЕННЫЕ МАГАЗИНЫ.",
    heroTitle: "Всё нужное — в одном месте.", heroText: "Находите официальные магазины и бренды Казахстана на одной платформе.",
    explore: "Смотреть категории", partner: "Стать продавцом", trust: "Только проверенные партнёры", delivery: "Доставка по Казахстану", help: "Поддержка покупателей",
    popular: "Покупайте по категориям", popularText: "Начните поиск с подходящей категории.",
    electronics: "Электроника", home: "Дом и быт", fashion: "Одежда и аксессуары", beauty: "Красота и уход", sports: "Спорт и отдых", kids: "Товары для детей",
    storesTitle: "Покупайте в надёжных магазинах", storesText: "Каталог будет обновляться по мере подключения партнёрских магазинов.",
    emptyTitle: "Каталог готовится к запуску", emptyText: "Мы подключаем магазины-партнёры. Скоро здесь появятся реальные товары.",
    become: "Подключить магазин", footer: "Новый уровень торговли.", cart: "Корзина", account: "Аккаунт"
  },
  en: {
    promo: "SALEM — a new level of commerce",
    search: "Search products, brands and stores",
    categories: "Categories", stores: "Stores", deals: "Offers",
    support: "Support", signIn: "Sign in", heroEyebrow: "ONE PLATFORM. TRUSTED STORES.",
    heroTitle: "Everything you need, in one place.", heroText: "Discover official stores and brands across Kazakhstan in one marketplace.",
    explore: "Explore categories", partner: "Become a seller", trust: "Verified partners only", delivery: "Delivery across Kazakhstan", help: "Customer support",
    popular: "Shop by category", popularText: "Start with a category that fits what you need.",
    electronics: "Electronics", home: "Home & living", fashion: "Fashion & accessories", beauty: "Beauty & care", sports: "Sports & outdoors", kids: "Kids",
    storesTitle: "Shop with trusted stores", storesText: "The catalog will grow as partner stores are onboarded.",
    emptyTitle: "The catalog is getting ready", emptyText: "We are onboarding partner stores. Real products will appear here after verification.",
    become: "Add your store", footer: "A new level of commerce.", cart: "Cart", account: "Account"
  }
};

const categories = [
  { key: "electronics", icon: "⌁" },
  { key: "home", icon: "⌂" },
  { key: "fashion", icon: "◇" },
  { key: "beauty", icon: "✳" },
  { key: "sports", icon: "↗" },
  { key: "kids", icon: "♡" }
] as const;

export default function HomePage() {
  const [locale, setLocale] = useState<Locale>("kk");
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const t = useMemo(() => copy[locale], [locale]);

  return (
    <main>
      <div className="announcement">{t.promo}<span>✦</span>Қазақстан бойынша</div>
      <header className="header">
        <a className="brand" href="#" aria-label="SALEM home"><span className="brand-mark">S</span><span>SALEM<small>САУДА ЖАҢА ДЕҢГЕЙДЕ</small></span></a>
        <nav className="desktop-nav"><a href="#categories">{t.categories}</a><a href="#stores">{t.stores}</a><a href="#support">{t.support}</a></nav>
        <div className="header-actions">
          <div className="language">
            {(["kk", "ru", "en"] as Locale[]).map((l) => <button key={l} className={locale === l ? "active" : ""} onClick={() => setLocale(l)}>{l.toUpperCase()}</button>)}
          </div>
          <button className="icon-button" aria-label={t.cart}><ShoppingBag size={19}/></button>
          <button className="sign-in">{t.signIn}<ArrowRight size={16}/></button>
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu"><Menu/></button>
        </div>
      </header>
      {menuOpen && <div className="mobile-nav"><a href="#categories">{t.categories}</a><a href="#stores">{t.stores}</a><a href="#support">{t.support}</a></div>}

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span/> {t.heroEyebrow}</div>
          <h1>{t.heroTitle}</h1>
          <p>{t.heroText}</p>
          <div className="search-box"><Search size={20}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search}/><button aria-label="Search"><ArrowRight size={18}/></button></div>
          <div className="hero-buttons"><a className="primary-button" href="#categories">{t.explore}<ArrowRight size={17}/></a><a className="text-button" href="#partner">{t.partner}</a></div>
          <div className="hero-proof"><span><ShieldCheck size={16}/>{t.trust}</span><span><Truck size={16}/>{t.delivery}</span></div>
        </div>
        <div className="hero-art" aria-label="SALEM marketplace visual">
          <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
          <div className="art-card card-main"><div className="art-card-top"><span>SALEM / MARKETPLACE</span><span className="live-dot"/></div><div className="art-monogram">S</div><div className="art-card-bottom"><b>Сауда жаңа деңгейде.</b><span>SHOP WITH CONFIDENCE</span></div></div>
          <div className="floating-tag tag-one"><BadgeCheck size={17}/> VERIFIED STORES</div>
          <div className="floating-tag tag-two"><Package size={17}/> KZ DELIVERY</div>
          <div className="floating-tag tag-three"><Store size={17}/> OFFICIAL BRANDS</div>
        </div>
      </section>

      <section className="benefits">
        <div><ShieldCheck/><span><b>{t.trust}</b><small>Verified store onboarding</small></span></div>
        <div><Truck/><span><b>{t.delivery}</b><small>Delivery partner integrations</small></span></div>
        <div><Headphones/><span><b>{t.help}</b><small>Human support when needed</small></span></div>
      </section>

      <section className="section" id="categories">
        <div className="section-heading"><div><span className="section-kicker">DISCOVER SALEM</span><h2>{t.popular}</h2><p>{t.popularText}</p></div><a href="#stores">{t.stores}<ArrowRight size={16}/></a></div>
        <div className="category-grid">
          {categories.map((c, i) => <a className="category-card" href="#stores" key={c.key}><span className={"category-icon tone-" + i}>{c.icon}</span><b>{t[c.key]}</b><ArrowRight size={16}/></a>)}
        </div>
      </section>

      <section className="stores-section" id="stores">
        <div className="section-heading"><div><span className="section-kicker">OFFICIAL PARTNERS</span><h2>{t.storesTitle}</h2><p>{t.storesText}</p></div><span className="verified-label"><BadgeCheck size={16}/> VERIFIED ONLY</span></div>
        <div className="empty-catalog"><div className="empty-icon"><Store size={27}/></div><h3>{t.emptyTitle}</h3><p>{t.emptyText}</p><a href="#partner" className="primary-button">{t.become}<ArrowRight size={17}/></a></div>
      </section>

      <section className="partner-banner" id="partner"><div><span className="section-kicker">FOR BUSINESS</span><h2>Bring your store to SALEM.</h2><p>Reach customers across Kazakhstan with one seller workspace.</p></div><a className="light-button" href="mailto:partners@salem.kz">Partner with us<ArrowRight size={17}/></a></section>
      <footer id="support"><a className="brand footer-brand" href="#"><span className="brand-mark">S</span><span>SALEM<small>{t.footer}</small></span></a><div className="footer-links"><a href="#categories">{t.categories}</a><a href="#partner">{t.partner}</a><a href="mailto:support@salem.kz">{t.support}</a></div><span className="copyright">© {new Date().getFullYear()} SALEM</span></footer>
    </main>
  );
}
