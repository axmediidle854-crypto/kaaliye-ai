"use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
}

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setProducts(data);
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !price) return;
    setLoading(true);
    setMessage("");

    const { error } = await supabase.from("products").insert([
      {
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
      setMessage("Alaabta si guul ah ayaa loo kaydiyay!");
      setName("");
      setPrice("");
      setDescription("");
      setImageUrl("");
      fetchProducts();
    }
  }

  async function handleDelete(id: string) {
    await supabase.from("products").delete().eq("id", id);
    fetchProducts();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-900/60 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center font-bold text-slate-950">
              K
            </div>
            <h1 className="text-lg font-bold">Kaaliye AI — Dashboard-ka Ganacsiga</h1>
          </div>
          <Link
            href="/"
            className="text-sm text-slate-300 hover:text-emerald-400 transition"
          >
            ← Ku noqo Bogga Hore
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-3 gap-8">
        <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl h-fit">
          <h2 className="text-xl font-bold text-emerald-400 mb-4">Ku Dar Alaab Cusub</h2>
          <form onSubmit={handleAddProduct} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1">Magaca Alaabta *</label>
              <input
                type="text"
                required
                placeholder="Tusaale: Saacad Smart Watch"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2.5 text-white focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Qiimaha ($ USD) *</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="25"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2.5 text-white focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Link-ga Sawirka (Image URL)</label>
              <input
                type="url"
                placeholder="https://..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2.5 text-white focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Faahfaahin Kooban</label>
              <textarea
                rows={3}
                placeholder="Midabka, cabbirka, iyo tayada alaabta..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2.5 text-white focus:border-emerald-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Waa la kaydinayaa..." : "+ Kaydi Alaabta"}
            </button>

            {message && (
              <p className="text-sm text-center text-emerald-400 pt-1">{message}</p>
            )}
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold">
            Alaabta Bakhaarka Ku Jirta ({products.length})
          </h2>

          {products.length === 0 ? (
            <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-12 text-center text-slate-400">
              Weli wax alaab ah kuma jirto bakhaarka. Ka bilow dhinaca bidix si aad ugu darto!
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {products.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-44 object-cover bg-slate-800"
                    />
                  )}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg">{item.name}</h3>
                      <span className="bg-emerald-500/20 text-emerald-300 font-bold px-3 py-1 rounded-lg text-sm">
                        ${item.price}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-sm text-slate-400">{item.description}</p>
                    )}
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-xs text-red-400 hover:text-red-300 pt-2 cursor-pointer"
                    >
                      Tirtir Alaabtan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
