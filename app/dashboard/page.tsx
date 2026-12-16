"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export default function Dashboard() {
  const [biz, setBiz] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [reg, setReg] = useState(false);
  const [email, setEmail] = useState("");
  const [bName, setBName] = useState("");
  const [phone, setPhone] = useState("");
  const [loc, setLoc] = useState("");
  const [waId, setWaId] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [minP, setMinP] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const s = localStorage.getItem("kaaliye_biz_email");
    if (s) getBiz(s);
  }, []);

  async function getBiz(e: string) {
    const { data } = await sb.from("businesses").select("*").eq("email", e.trim().toLowerCase()).single();
    if (data) {
      setBiz(data);
      setWaId(data.whatsapp_phone_id || "");
      localStorage.setItem("kaaliye_biz_email", data.email);
      getItems(data.id);
    }
  }

  async function getItems(id: string) {
    const { data } = await sb.from("products").select("*").eq("business_id", id).order("created_at", { ascending: false });
    if (data) setItems(data);
  }

  async function auth(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const em = email.trim().toLowerCase();
    if (!reg) {
      const { data } = await sb.from("businesses").select("*").eq("email", em).single();
      if (!data) return setMsg("Email-kan lama helin. Hoosta ka riix Is diiwaangeli.");
      setBiz(data);
      setWaId(data.whatsapp_phone_id || "");
      localStorage.setItem("kaaliye_biz_email", data.email);
      getItems(data.id);
    } else {
      const exp = new Date(Date.now() + 7 * 86400000).toISOString();
      const { data, error } = await sb.from("businesses").insert([{ email: em, business_name: bName, whatsapp_number: phone, location: loc, subscription_status: "trial", expires_at: exp }]).select().single();
      if (error || !data) return setMsg("Cilad: " + (error?.message || "Hubi xogta"));
      setBiz(data);
      localStorage.setItem("kaaliye_biz_email", data.email);
    }
  }

  async function saveWa() {
    if (!biz) return;
    await sb.from("businesses").update({ whatsapp_phone_id: waId.trim() }).eq("id", biz.id);
    setMsg("WhatsApp si guul leh ayaa loogu xiray!");
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!biz) return;
    setBusy(true);
    let url = "";
    if (file) {
      const path = `${biz.id}/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await sb.storage.from("product-images").upload(path, file);
      if (!error) url = sb.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
    await sb.from("products").insert([{ business_id: biz.id, name, price: Number(price), min_price: Number(minP || price), description: desc, image_url: url }]);
    setName(""); setPrice(""); setMinP(""); setDesc(""); setFile(null); setBusy(false);
    setMsg("Alaabta waa la kaydiyay!");
    getItems(biz.id);
  }

  if (!biz) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <form onSubmit={auth} className="bg-slate-900 border border-white/10 p-8 rounded-2xl w-full max-w-md space-y-4">
          <h1 className="text-2xl font-bold text-center text-emerald-400">{reg ? "Diiwaangeli Dukaan" : "Soo Gal Dukaankaaga"}</h1>
          <input type="email" required placeholder="Email-kaaga" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
          {reg && (<>
            <input type="text" required placeholder="Magaca Dukaanka" value={bName} onChange={(e) => setBName(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
            <input type="text" required placeholder="Lambarka WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
            <input type="text" required placeholder="Goobta / Cinwaanka" value={loc} onChange={(e) => setLoc(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
          </>)}
          {msg && <p className="text-red-400 text-sm text-center">{msg}</p>}
          <button type="submit" className="w-full bg-emerald-500 text-slate-950 font-bold py-3 rounded-xl">{reg ? "Fur Akoonka" : "Soo Gal"}</button>
          <p onClick={() => { setReg(!reg); setMsg(""); }} className="text-center text-sm text-emerald-400 cursor-pointer pt-2">{reg ? "Akoon ma leedahay? Soo gal" : "Is diiwaangeli (7 Maalmood Bilaash)"}</p>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center bg-slate-900 p-5 rounded-2xl border border-white/10">
          <div><h1 className="text-xl font-bold text-emerald-400">{biz.business_name}</h1><p className="text-sm text-slate-400">{biz.location}</p></div>
          <button onClick={() => { localStorage.removeItem("kaaliye_biz_email"); setBiz(null); }} className="text-sm bg-white/10 px-4 py-2 rounded-lg">Ka Bax</button>
        </div>
        <div className="bg-slate-900 border border-emerald-500/30 p-5 rounded-2xl space-y-3">
          <h2 className="font-bold text-emerald-400">WhatsApp Phone Number ID</h2>
          <div className="flex gap-3">
            <input type="text" placeholder="1530596156798187" value={waId} onChange={(e) => setWaId(e.target.value)} className="flex-1 p-3 rounded-xl bg-slate-800 border border-white/10" />
            <button onClick={saveWa} className="bg-emerald-500 text-slate-950 font-bold px-5 rounded-xl">Ku Xir</button>
          </div>
          {msg && <p className="text-emerald-400 text-sm">{msg}</p>}
        </div>
        <form onSubmit={add} className="bg-slate-900 border border-white/10 p-6 rounded-2xl space-y-4">
          <h2 className="text-xl font-bold text-emerald-400">Ku Dar Dhar / Kabo</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input type="text" required placeholder="Magaca alaabta" value={name} onChange={(e) => setName(e.target.value)} className="p-3 rounded-xl bg-slate-800 border border-white/10" />
            <input type="number" required placeholder="Qiimaha ($)" value={price} onChange={(e) => setPrice(e.target.value)} className="p-3 rounded-xl bg-slate-800 border border-white/10" />
            <input type="number" placeholder="Gorgortanka ugu yar ($)" value={minP} onChange={(e) => setMinP(e.target.value)} className="p-3 rounded-xl bg-slate-800 border border-white/10" />
          </div>
          <input type="text" placeholder="Faahfaahin" value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-sm text-slate-400" />
          <button type="submit" disabled={busy} className="w-full bg-emerald-500 text-slate-950 font-bold py-3 rounded-xl">{busy ? "Waa la kaydinayaa..." : "+ Kaydi Alaabta"}</button>
        </form>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {items.map((p) => (
            <div key={p.id} className="bg-slate-900 border border-white/10 p-4 rounded-xl space-y-2">
              {p.image_url && <img src={p.image_url} alt={p.name} className="w-full h-40 object-cover rounded-lg" />}
              <div className="flex justify-between font-bold"><span>{p.name}</span><span className="text-emerald-400">${p.price}</span></div>
              <p className="text-xs text-slate-400">{p.description}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
