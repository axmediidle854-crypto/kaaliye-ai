"use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Business {
  id: string;
  owner_email: string;
  business_name: string;
  category: string;
  subscription_status: string;
  monthly_fee: number;
  expires_at: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
}

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [bizName, setBizName] = useState("");
  const [category, setCategory] = useState("Huteelo & Dalxiis");
  const [isRegister, setIsRegister] = useState(false);
  const [biz, setBiz] = useState<Business | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const [items, setItems] = useState<Product[]>([]);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [img, setImg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("kaaliye_biz_email");
    if (saved) fetchBiz(saved);
  }, []);

  async function fetchBiz(userEmail: string) {
    setBusy(true);
    setErrorMsg("");
    const { data, error } = await supabase
      .from("businesses")
      .select("*")
      .eq("owner_email", userEmail.trim().toLowerCase())
      .single();
    setBusy(false);
    if (error || !data) {
      setErrorMsg("Email-kan lama diiwaangelin. Dooro 'Is Diiwaangeli'.");
      localStorage.removeItem("kaaliye_biz_email");
      return;
    }
    setBiz(data);
    localStorage.setItem("kaaliye_biz_email", data.owner_email);
    loadItems(data.id);
  }

  async function onAuth(e: React.FormEvent) {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean) return;
    if (!isRegister) return fetchBiz(clean);
    if (!bizName.trim()) return setErrorMsg("Geli magaca ganacsigaaga.");

    setBusy(true);
    setErrorMsg("");
    const { data, error } = await supabase
      .from("businesses")
      .insert([{ owner_email: clean, business_name: bizName.trim(), category }])
      .select()
      .single();
    setBusy(false);
    if (error || !data) {
      setErrorMsg("Email-kan horay ayaa loo diiwaangeliyay.");
      return;
    }
    setBiz(data);
    localStorage.setItem("kaaliye_biz_email", data.owner_email);
    loadItems(data.id);
  }

  async function loadItems(bizId: string) {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("business_id", bizId)
      .order("created_at", { ascending: false });
    if (data) setItems(data);
  }

  async function onAddItem(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !price || !biz) return;
    setBusy(true);
    const { error } = await supabase.from("products").insert([
      {
        business_id: biz.id,
        name: title,
        price: parseFloat(price),
        description: desc,
        image_url: img,
      },
    ]);
    setBusy(false);
    if (error) {
      setStatusMsg("Khalad: " + error.message);
    } else {
      setStatusMsg("Si guul ah ayaa loo kaydiyay!");
      setTitle("");
      setPrice("");
      setDesc("");
      setImg("");
      loadItems(biz.id);
    }
  }

  async function onDeleteItem(id: string) {
    if (!biz) return;
    await supabase.from("products").delete().eq("id", id);
    loadItems(biz.id);
  }

  function logout() {
    localStorage.removeItem("kaaliye_biz_email");
    setBiz(null);
    setItems([]);
  }

  if (!biz) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-white/10 p-8 rounded-3xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 font-bold text-2xl flex items-center justify-center mx-auto">
              K
            </div>
            <h1 className="text-2xl font-bold">
              {isRegister ? "Fur Akoon Ganacsi Cusub" : "Soo Gal Dashboard-ka"}
            </h1>
            <p className="text-sm text-slate-400">
              {isRegister ? "7 maalmood oo tijaabo bilaash ah (Kadib $40/bishii)" : "Geli email-ka ganacsigaaga"}
            </p>
          </div>
          <form onSubmit={onAuth} className="space-y-4">
            <input
              type="email"
              required
              placeholder="Email-ka ganacsiga (tusaale: huteel@gmail.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white outline-none"
            />
            {isRegister && (
              <>
                <input
                  type="text"
                  required
                  placeholder="Magaca Ganacsiga / Huteelka"
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white outline-none"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white outline-none"
                >
                  <option value="Huteelo & Dalxiis">Huteelo &amp; Dalxiis</option>
                  <option value="Dhar & Kabo">Dhar &amp; Kabo</option>
                  <option value="Elektaroonik & Telefoono">Elektaroonik &amp; Telefoono</option>
                  <option value="Maqaayad & Cunto">Maqaayad &amp; Cunto</option>
                  <option value="Farmashiiye & Caafimaad">Farmashiiye &amp; Caafimaad</option>
                  <option value="Ganacsi Kale">Ganacsi Kale</option>
                </select>
              </>
            )}
            {errorMsg && <p className="text-sm text-red-400 text-center">{errorMsg}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3.5 rounded-xl cursor-pointer"
            >
              {busy ? "Sug..." : isRegister ? "Samee Akoonka" : "Soo Gal"}
            </button>
          </form>
          <div className="text-center pt-2 border-t border-white/10">
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setErrorMsg("");
              }}
              className="text-sm text-emerald-400 hover:underline cursor-pointer"
            >
              {isRegister ? "Horay ma u lahayd akoon? Soo gal" : "Akoon ma lihid? Is diiwaangeli (7 Maalmood Bilaash)"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const expired =
    biz.subscription_status === "expired" ||
    new Date(biz.expires_at).getTime() < Date.now();

  if (expired) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-slate-900 border border-red-500/40 p-8 rounded-3xl text-center space-y-5">
          <h1 className="text-2xl font-bold text-red-400">Adeeggaaga Bisha Wuu Dhammaaday</h1>
          <p className="text-slate-300">
            Mudane/Marwo <span className="font-bold text-white">{biz.business_name}</span>, wakhtigii isticmaalka Kaaliye AI wuu dhammaaday.
          </p>
          <div className="bg-slate-950 border border-white/10 p-5 rounded-2xl text-left space-y-2 text-sm">
            <p className="text-emerald-400 font-bold">Qiimaha Bisha: ${biz.monthly_fee} USD</p>
            <p className="text-slate-300">Ku soo dir lacagta bisha ($40) mid ka mid ah lambarradan:</p>
            <p className="text-white font-mono">ZAAD (Telesom): 0634509864</p>
            <p className="text-white font-mono">eDahab (Somtel): 0654509864</p>
          </div>
          <button onClick={logout} className="text-sm text-slate-400 hover:text-white cursor-pointer">
            Ka bax akoonkan
          </button>
        </div>
      </main>
    );
  }

  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(biz.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  );
  const isHotel = biz.category === "Huteelo & Dalxiis";

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-900/60 px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold">{biz.business_name}</h1>
            <p className="text-xs text-emerald-400">
              {biz.category} - {daysLeft} maalmood ayaa kuu haray (${biz.monthly_fee}/bishii)
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-slate-300 hover:text-emerald-400">
              Bogga Hore
            </Link>
            <button onClick={logout} className="text-sm bg-white/10 px-3 py-1.5 rounded-lg cursor-pointer">
              Ka Bax
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-3 gap-8">
        <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl h-fit">
          <h2 className="text-xl font-bold text-emerald-400 mb-4">
            {isHotel ? "Ku Dar Qol / Adeeg" : "Ku Dar Alaab Cusub"}
          </h2>
          <form onSubmit={onAddItem} className="space-y-4">
            <input
              type="text"
              required
