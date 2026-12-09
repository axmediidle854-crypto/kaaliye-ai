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
  whatsapp_phone_id: string | null;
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
  const [emailInput, setEmailInput] = useState("");
  const [bizNameInput, setBizNameInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("Huteelo & Dalxiis");
  const [isRegistering, setIsRegistering] = useState(false);

  const [business, setBusiness] = useState<Business | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedEmail = localStorage.getItem("kaaliye_biz_email");
    if (savedEmail) {
      loadBusiness(savedEmail);
    }
  }, []);

  async function loadBusiness(email: string) {
    setAuthLoading(true);
    setAuthError("");
    const { data, error } = await supabase
      .from("businesses")
      .select("*")
      .eq("owner_email", email.trim().toLowerCase())
      .single();

    setAuthLoading(false);
    if (error || !data) {
      setAuthError("Email-kan lama diiwaangelin. Fadlan dooro 'Is Diiwaangeli'.");
      localStorage.removeItem("kaaliye_biz_email");
      return;
    }

    setBusiness(data);
    localStorage.setItem("kaaliye_biz_email", data.owner_email);
    fetchProducts(data.id);
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail) return;

    if (!isRegistering) {
      await loadBusiness(cleanEmail);
      return;
    }

    if (!bizNameInput.trim()) {
      setAuthError("Fadlan geli magaca ganacsigaaga.");
      return;
    }

    setAuthLoading(true);
    setAuthError("");

    const { data, error } = await supabase
      .from("businesses")
      .insert([
        {
          owner_email: cleanEmail,
          business_name: bizNameInput.trim(),
          category: categoryInput,
        },
      ])
      .select()
      .single();

    setAuthLoading(false);
    if (error) {
      setAuthError("Email-kan horay ayaa loo diiwaangeliyay ama cilad ayaa dhacday.");
    } else if (data) {
      setBusiness(data);
      localStorage.setItem("kaaliye_biz_email", data.owner_email);
      fetchProducts(data.id);
    }
  }

  async function fetchProducts(bizId: string) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("business_id", bizId)
      .order("created_at", { ascending: false });
    if (!error && data) setProducts(data);
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !price || !business) return;
    setLoading(true);
    setMessage("");

    const { error } = await supabase.from("products").insert([
      {
        business_id: business.id,
        name,
        price: parseFloat(price),
        description,
        image_url: imageUrl,
      },
    ]);

    setLoading(false);
    if (error) {
      setMessage("Khalad ayaa dhacay: " + error.message);
    } else {
      setMessage("Si guul ah ayaa loo kaydiyay!");
      setName("");
      setPrice("");
      setDescription("");
      setImageUrl("");
      fetchProducts(business.id);
    }
  }

  async function handleDelete(id: string) {
    if (!business) return;
    await supabase.from("products").delete().eq("id", id);
    fetchProducts(business.id);
  }

  function handleLogout() {
    localStorage.removeItem("kaaliye_biz_email");
    setBusiness(null);
    setProducts([]);
  }

  if (!business) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-slate-900 border border-white/10 p-8 rounded-3xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 font-extrabold text-2xl flex items-center justify-center mx-auto">
              K
            </div>
            <h1 className="text-2xl font-bold">
              {isRegistering ? "Fur Akoon Ganacsi Cusub" : "Soo Gal Dashboard-ka"}
            </h1>
            <p className="text-sm text-slate-400">
              {isRegistering
                ? "Hel 7 maalmood oo tijaabo bilaash ah (Kadib $40/bishii)"
                : "Geli email-ka ganacsigaaga si aad u maamusho adeeggaaga"}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1">Email-ka Ganacsiga *</label>
              <input
                type="email"
                required
                placeholder="tusaale: huteel@gmail.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none"
              />
            </div>

            {isRegistering && (
              <>
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Magaca Ganacsiga / Huteelka *</label>
                  <input
                    type="text"
                    required
                    placeholder="Tusaale: Damal Hotel / Hargeysa Fashion"
                    value={bizNameInput}
                    onChange={(e) => setBizNameInput(e.target.value)}
                    className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-300 mb-1">Nooca Ganacsiga *</label>
                  <select
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none"
                  >
                    <option value="Huteelo & Dalxiis">Huteelo &amp; Dalxiis (Hotels &amp; Rooms)</option>
                    <option value="Dhar & Kabo">Dhar &amp; Kabo (Fashion)</option>
                    <option value="Elektaroonik & Telefoono">Elektaroonik &amp; Telefoono</option>
                    <option value="Maqaayad & Cunto">Maqaayad &amp; Cunto</option>
                    <option value="Farmashiiye & Caafimaad">Farmashiiye &amp; Caafimaad</option>
                    <option value="Guryo & Qalabka Guriga">Guryo &amp; Qalabka Guriga</option>
                    <option value="Ganacsi Kale">Ganacsi Kale</option>
                  </select>
                </div>
              </>
            )}

            {authError && (
              <p className="text-sm text-red-400 text-center">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3.5 rounded-xl transition cursor-pointer"
            >
              {authLoading
                ? "Sug wax yar..."
                : isRegistering
                ? "Samee Akoonka Ganacsiga →"
                : "Soo Gal →"}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-white/10">
            <button
              onClick={() => {
                setIsRegistering(!isRegistering);
                setAuthError("");
              }}
              className="text-sm text-emerald-400 hover:underline cursor-pointer"
            >
              {isRegistering
                ? "Horay ma u lahayd akoon? Soo gal halkan"
                : "Akoon ma lihid? Is diiwaangeli halkan (7 Maalmood Bilaash)"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const isExpired =
    business.subscription_status === "expired" ||
    new Date(business.expires_at).getTime() < Date.now();

  if (isExpired) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
        <div className="max-w-lg w-full bg-slate-900 border border-red-500/40 p-8 rounded-3xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center text-3xl mx-auto">
            !
          </div>
          <h1 className="text-2xl font-bold text-red-400">
            Adeeggaaga Bisha Wuu Dhammaaday (Suspended)
          </h1>
          <p className="text-slate-300 leading-relaxed">
            Mudane/Marwo <span className="font-bold text-white">{business.business_name}</span>, wakhtigii isticmaalka Kaaliye AI wuu dhammaaday. AI-ga WhatsApp-ka iyo Dashboard-ka si otomaatig ah ayaa loo hakiyay.
          </p>
          <div className="bg-slate-950 border border-white/10 p-5 rounded-2xl text-left space-y-2 text-sm">
            <p className="text-emerald-400 font-bold text-base">
              Qiimaha Bisha: ${business.monthly_fee} USD
            </p>
            <p className="text-slate-300">
