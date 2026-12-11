"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [bizName, setBizName] = useState("");
  const [location, setLocation] = useState("");
  const [waNum, setWaNum] = useState("");
  const [isReg, setIsReg] = useState(false);
  const [biz, setBiz] = useState<any>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [waPhoneId, setWaPhoneId] = useState("");
  const [waSaved, setWaSaved] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState<File | null>(null);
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
    setBiz(data); setWaPhoneId(data.whatsapp_phone_id || ""); setWaNum(data.whatsapp_number || "");
    localStorage.setItem("kaaliye_biz_email", data.owner_email); loadItems(data.id);
  }

  async function onAuth(ev: React.FormEvent) {
    ev.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!isReg) return loadBiz(clean);
    if (!bizName.trim() || !location.trim() || !waNum.trim()) return setErr("Buuxi magaca, goobta, iyo WhatsApp-ka.");
    setBusy(true); setErr("");
    const { data, error } = await supabase.from("businesses").insert([{ owner_email: clean, business_name: bizName.trim(), location: location.trim(), whatsapp_number: waNum.trim(), category: "Dhar & Kabo", monthly_fee: 10 }]).select().single();
    setBusy(false);
    if (error || !data) return setErr("Email-kan horay ayaa loo diiwaangeliyay.");
    setBiz(data); localStorage.setItem("kaaliye_biz_email", data.owner_email); loadItems(data.id);
  }

  async function saveWhatsApp(ev: React.FormEvent) {
    ev.preventDefault();
    if (!biz) return;
    await supabase.from("businesses").update({ whatsapp_number: waNum.trim(), whatsapp_phone_id: waPhoneId.trim() }).eq("id", biz.id);
    setWaSaved("WhatsApp-ka dukaanka si guul ah ayaa loo xiray!");
  }

  async function loadItems(id: string) {
    const { data } = await supabase.from("products").select("*").eq("business_id", id).order("created_at", { ascending: false });
    if (data) setItems(data);
  }

  async function onAdd(ev: React.FormEvent) {
    ev.preventDefault();
    if (!title || !price || !biz) return;
    setBusy(true); setMsg("");
    let uploadedUrl = "";
    if (file) {
      const fileName = `${biz.id}-${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage.from("product-images").upload(fileName, file);
      if (!upErr) { uploadedUrl = supabase.storage.from("product-images").getPublicUrl(fileName).data.publicUrl; }
    }
    const { error } = await supabase.from("products").insert([{ business_id: biz.id, name: title, price: parseFloat(price), min_price: minPrice ? parseFloat(minPrice) : parseFloat(price), description: desc, image_url: uploadedUrl }]);
    setBusy(false);
    if (error) setMsg("Khalad: " + error.message);
    else { setMsg("Alaabta & sawirka waa la kaydiyay!"); setTitle(""); setPrice(""); setMinPrice(""); setDesc(""); setFile(null); loadItems(biz.id); }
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
          <p className="text-xs text-center text-emerald-400">7 Maalmood Bilaash | 3 Bilood $10/bishii | Kadib $40/bishii</p>
          <form onSubmit={onAuth} className="space-y-3">
            <input type="email" required placeholder="Email-ka dukaanka" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white" />
            {isReg && (
              <>
                <input type="text" required placeholder="Magaca Dukaanka (tusaale: Hargeysa Fashion)" value={bizName} onChange={(e) => setBizName(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white" />
                <input type="text" required placeholder="Lambarka WhatsApp-ka Dukaanka (25263...)" value={waNum} onChange={(e) => setWaNum(e.target.value)} className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-4 py-3 text-white" />
                <input type="text" required placeholder="Goobta / Location-ka (tusaale: Suuqa Gobanimo, Hargeysa)" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white" />
              </>
            )}
            {err && <p className="text-sm text-red-400 text-center">{err}</p>}
            <button type="submit" disabled={busy} className="w-full bg-emerald-500 text-slate-950 font-bold py-3.5 rounded-xl cursor-pointer">{busy ? "Sug..." : isReg ? "Fur Akoonka" : "Soo Gal"}</button>
          </form>
          <button onClick={() => { setIsReg(!isReg); setErr(""); }} className="w-full text-sm text-emerald-400 hover:underline cursor-pointer">{isReg ? "Akoon ma leedahay? Soo gal" : "Is diiwaangeli (7 Maalmood Bilaash)"}</button>
        </div>
      </main>
    );
  }

  if (biz.subscription_status === "expired" || new Date(biz.expires_at).getTime() < Date.now()) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-slate-900 border border-red-500/40 p-8 rounded-3xl text-center space-y-5">
          <h1 className="text-2xl font-bold text-red-400">Adeeggaaga Bisha Wuu Dhammaaday</h1>
          <p className="text-slate-300">Mudane/Marwo <span className="font-bold text-white">{biz.business_name}</span>, wakhtigii isticmaalka wuu dhammaaday oo shaqada waa la xiray.</p>
          <div className="bg-slate-950 border border-white/10 p-5 rounded-2xl text-left space-y-2 text-sm">
            <p className="text-emerald-400 font-bold">Qiimaha: ${biz.monthly_fee}/bishii (3 bilood $10, kadib $40)</p>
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
      <header className="border-b border-white/10 bg-slate-900/60 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold">{biz.business_name} | {biz.location}</h1>
          <p className="text-xs text-emerald-400">{daysLeft} maalmood ayaa haray | ${biz.monthly_fee}/bishii | ZAAD: 0634509864 | eDahab: 0654509864</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm text-slate-300 hover:text-emerald-400">Bogga Hore</Link>
          <button onClick={logout} className="text-sm bg-white/10 px-3 py-1.5 rounded-lg cursor-pointer">Ka Bax</button>
        </div>
      </header>
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <form onSubmit={saveWhatsApp} className="bg-emerald-950/30 border border-emerald-500/30 p-5 rounded-2xl flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-emerald-300 mb-1">Lambarka WhatsApp-ka Dukaanka (25263...)</label>
            <input type="text" required value={waNum} onChange={(e) => setWaNum(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2 text-sm text-white" />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-emerald-300 mb-1">WhatsApp Phone Number ID (Meta API)</label>
            <input type="text" placeholder="Tusaale: 1092837465..." value={waPhoneId} onChange={(e) => setWaPhoneId(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2 text-sm text-white" />
          </div>
          <button type="submit" className="bg-emerald-500 text-slate-950 font-bold px-5 py-2 rounded-xl text-sm cursor-pointer">Ku Xir WhatsApp-ka</button>
          {waSaved && <p className="w-full text-xs text-emerald-400">{waSaved}</p>}
        </form>
        <div className="grid lg:grid-cols-3 gap-8">
          <form onSubmit={onAdd} className="bg-slate-900 border border-white/10 p-6 rounded-2xl h-fit space-y-4">
            <h2 className="text-xl font-bold text-emerald-400">Ku Dar Dhar / Kabo</h2>
