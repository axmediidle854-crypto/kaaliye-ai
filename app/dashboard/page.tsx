"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [bizName, setBizName] = useState("");
  const [isReg, setIsReg] = useState(false);
  const [biz, setBiz] = useState<any>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const [items, setItems] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [img, setImg] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("kaaliye_biz_email");
    if (saved) loadBiz(saved);
  }, []);

  async function loadBiz(e: string) {
    setBusy(true); setErr("");
    const { data, error } = await supabase.from("businesses").select("*").eq("owner_email", e.trim().toLowerCase()).single();
    setBusy(false);
    if (error || !data) { setErr("Email-kan lama helin. Dooro 'Is Diiwaangeli'."); localStorage.removeItem("kaaliye_biz_email"); return; }
    setBiz(data); localStorage.setItem("kaaliye_biz_email", data.owner_email); loadItems(data.id);
  }

  async function onAuth(ev: React.FormEvent) {
    ev.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!isReg) return loadBiz(clean);
    if (!bizName.trim()) return setErr("Geli magaca dukaanka.");
    setBusy(true); setErr("");
    const { data, error } = await supabase.from("businesses").insert([{ owner_email: clean, business_name: bizName.trim(), category: "Dhar & Kabo", monthly_fee: 10 }]).select().single();
    setBusy(false);
    if (error || !data) return setErr("Email-kan horay ayaa loo diiwaangeliyay.");
    setBiz(data); localStorage.setItem("kaaliye_biz_email", data.owner_email); loadItems(data.id);
  }

  async function loadItems(id: string) {
    const { data } = await supabase.from("products").select("*").eq("business_id", id).order("created_at", { ascending: false });
    if (data) setItems(data);
  }

  async function onAdd(ev: React.FormEvent) {
    ev.preventDefault();
    if (!title || !price || !biz) return;
    setBusy(true);
    const { error } = await supabase.from("products").insert([{ business_id: biz.id, name: title, price: parseFloat(price), min_price: minPrice ? parseFloat(minPrice) : parseFloat(price), description: desc, image_url: img }]);
    setBusy(false);
    if (error) setMsg("Khalad: " + error.message);
    else { setMsg("Waa la kaydiyay!"); setTitle(""); setPrice(""); setMinPrice(""); setDesc(""); setImg(""); loadItems(biz.id); }
  }

  async function onDel(id: string) {
    if (!biz) return;
    await supabase.from("products").delete().eq("id", id);
    loadItems(biz.id);
  }

  function logout() { localStorage.removeItem("kaaliye_biz_email"); setBiz(null); setItems([]); }

  if (!biz) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-white/10 p-8 rounded-3xl space-y-5">
          <h1 className="text-2xl font-bold text-center">{isReg ? "Diiwaangeli Dukaan Dhar & Kabo" : "Soo Gal Dashboard-ka"}</h1>
          <p className="text-xs text-center text-emerald-400">7 Maalmood Bilaash • 3 Bilood $10/bishii • Kadib $40/bishii</p>
          <form onSubmit={onAuth} className="space-y-4">
            <input type="email" required placeholder="Email-ka dukaanka" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white" />
            {isReg && <input type="text" required placeholder="Magaca Dukaanka (tusaale: Hargeysa Shoes)" value={bizName} onChange={(e) => setBizName(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white" />}
            {err && <p className="text-sm text-red-400 text-center">{err}</p>}
            <button type="submit" disabled={busy} className="w-full bg-emerald-500 text-slate-950 font-bold py-3.5 rounded-xl cursor-pointer">{busy ? "Sug..." : isReg ? "Fur Akoonka" : "Soo Gal"}</button>
          </form>
          <button onClick={() => { setIsReg(!isReg); setErr(""); }} className="w-full text-sm text-emerald-400 hover:underline cursor-pointer">
            {isReg ? "Akoon horay ma u lahayd? Soo gal" : "Akoon ma lihid? Is diiwaangeli (7 Maalmood Bilaash)"}
          </button>
        </div>
      </main>
    );
  }

  const expired = biz.subscription_status === "expired" || new Date(biz.expires_at).getTime() < Date.now();
  if (expired) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-slate-900 border border-red-500/40 p-8 rounded-3xl text-center space-y-5">
          <h1 className="text-2xl font-bold text-red-400">Adeeggaaga Bisha Wuu Dhammaaday</h1>
          <p className="text-slate-300">Mudane/Marwo <span className="font-bold text-white">{biz.business_name}</span>, wakhtigii isticmaalka wuu dhammaaday oo shaqada si otomaatig ah ayaa loo xiray.</p>
          <div className="bg-slate-950 border border-white/10 p-5 rounded-2xl text-left space-y-2 text-sm">
            <p className="text-emerald-400 font-bold">Qiimaha Bisha: ${biz.monthly_fee} USD (3-da bilood ee hore $10, kadib $40)</p>
            <p className="text-slate-300">Ku soo dir lacagta lambarradan, kadibna rasiidka WhatsApp noogu soo dir:</p>
            <p className="text-white font-mono">ZAAD (Telesom): 0634509864</p>
            <p className="text-white font-mono">eDahab (Somtel): 0654509864</p>
          </div>
          <button onClick={logout} className="text-sm text-slate-400 hover:text-white cursor-pointer">Ka bax akoonkan</button>
        </div>
      </main>
    );
  }

  const daysLeft = Math.max(0, Math.ceil((new Date(biz.expires_at).getTime() - Date.now()) / 86400000));

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-900/60 px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold">{biz.business_name} (Dhar &amp; Kabo)</h1>
            <p className="text-xs text-emerald-400">{daysLeft} maalmood ayaa kuu haray • Qiimahaaga: ${biz.monthly_fee}/bishii • ZAAD: 0634509864 | eDahab: 0654509864</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-slate-300 hover:text-emerald-400">Bogga Hore</Link>
            <button onClick={logout} className="text-sm bg-white/10 px-3 py-1.5 rounded-lg cursor-pointer">Ka Bax</button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-3 gap-8">
        <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl h-fit">
          <h2 className="text-xl font-bold text-emerald-400 mb-4">Ku Dar Dhar / Kabo Cusub</h2>
          <form onSubmit={onAdd} className="space-y-4">
            <input type="text" required placeholder="Magaca (tusaale: Kabo Nike / Shaati)" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2.5 text-white" />
            <input type="number" step="0.01" required placeholder="Qiimaha Caadiga ah ($)" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2.5 text-white" />
            <input type="number" step="0.01" placeholder="Qiimaha Ugu Yar ee Gorgortanka ($)" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-4 py-2.5 text-white" />
            <input type="url" placeholder="Link-ga Sawirka (https://...)" value={img} onChange={(e) => setImg(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2.5 text-white" />
            <textarea rows={2} placeholder="Size-yada & Midabada (tusaale: 40-44, Madow)" value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2.5 text-white" />
            <button type="submit" disabled={busy} className="w-full bg-emerald-500 text-slate-950 font-bold py-3 rounded-xl cursor-pointer">{busy ? "Kaydinayaa..." : "+ Kaydi Alaabta"}</button>
            {msg && <p className="text-sm text-center text-emerald-400">{msg}</p>}
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold">Dharka &amp; Kabaha Bakhaarka ({items.length})</h2>
          {items.length === 0 ? (
            <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-12 text-center text-slate-400">Weli wax alaab ah laguma darin. Ka bilow dhinaca bidix!</div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {items.map((item) => (
                <div key={item.id} className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
                  {item.image_url && <img src={item.image_url} alt={item.name} className="w-full h-44 object-cover" />}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg">{item.name}</h3>
                      <span className="bg-emerald-500/20 text-emerald-300 font-bold px-3 py-1 rounded-lg text-sm">${item.price}</span>
                    </div>
