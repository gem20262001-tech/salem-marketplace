"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LockKeyhole, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Аккаунт тексерілмеді.");
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (profile?.role !== "admin") {
        await supabase.auth.signOut();
        throw new Error("Бұл аккаунтқа SALEM ADMIN рұқсаты берілмеген.");
      }
      router.replace("/admin");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Кіру сәтсіз аяқталды.");
    } finally { setBusy(false); }
  }

  return <main className="admin-login-shell">
    <div className="admin-login-card">
      <div className="admin-login-brand"><span className="admin-brand-mark">S</span><div><b>SALEM</b><small>ADMIN CONSOLE</small></div></div>
      <div className="admin-login-icon"><LockKeyhole size={23}/></div>
      <p className="admin-eyebrow">FOUNDER ACCESS</p>
      <h1>Қош келдің.</h1>
      <p className="admin-login-copy">SALEM жүйесін басқару үшін әкімші аккаунтыңмен кір.</p>
      {params.get("denied") && <div className="admin-error">Бұл аккаунтта әкімші рұқсаты жоқ.</div>}
      {error && <div className="admin-error">{error}</div>}
      <form onSubmit={submit} className="admin-login-form">
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com"/></label>
        <label>Құпиясөз<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Құпиясөз"/></label>
        <button disabled={busy}>{busy ? "Тексерілуде..." : "Қауіпсіз кіру"} <LockKeyhole size={16}/></button>
      </form>
      <div className="admin-login-foot"><ShieldCheck size={15}/> Қорғалған әкімші аймағы · SALEM</div>
    </div>
  </main>;
}
