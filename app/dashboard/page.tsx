  async function saveWa() {
    if (!biz) return;
    await supabase
      .from("businesses")
      .update({ whatsapp_phone_id: phoneId.trim() })
      .eq("id", biz.id);
    setMsg("WhatsApp Phone Number ID si guul leh ayaa loogu xiray!");
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!biz) return;
    setLoading(true);
    setMsg("");
    let imgUrl = "";
    if (file) {
      const ext = file.name.split(".").pop();
      const path = `${biz.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(path, file);
      if (!upErr) {
        const { data: pub } = supabase.storage
          .from("product-images")
          .getPublicUrl(path);
        imgUrl = pub.publicUrl;
      }
    }
    await supabase.from("products").insert([{
      business_id: biz.id,
      name,
      price: Number(price),
      min_price: Number(minPrice || price),
      description: desc,
      image_url: imgUrl,
    }]);
    setName(""); setPrice(""); setMinPrice(""); setDesc(""); setFile(null);
    setLoading(false);
    setMsg("Alaabta waa la kaydiyay!");
    loadItems(biz.id);
  }

  async function onDel(id: string) {
    await supabase.from("products").delete().eq("id", id);
    if (biz) loadItems(biz.id);
  }

  if (!biz) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <form onSubmit={onAuth} className="bg-slate-900 border border-white/10 p-8 rounded-2xl w-full max-w-md space-y-4">
          <h1 className="text-2xl font-bold text-center text-emerald-400">
            {isReg ? "Diiwaangeli Dukaan" : "Soo Gal Dukaankaaga"}
          </h1>
          <input type="email" required placeholder="Email-kaaga" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
          {isReg && (
            <>
              <input type="text" required placeholder="Magaca Dukaanka" value={bizName} onChange={(e) => setBizName(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
              <input type="text" required placeholder="Lambarka WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
              <input type="text" required placeholder="Goobta / Cinwaanka" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
            </>
          )}
          {msg && <p className="text-red-400 text-sm text-center">{msg}</p>}
          <button type="submit" className="w-full bg-emerald-500 text-slate-950 font-bold py-3 rounded-xl">
            {isReg ? "Fur Akoonka" : "Soo Gal"}
          </button>
          <p onClick={() => { setIsReg(!isReg); setMsg(""); }} className="text-center text-sm text-emerald-400 cursor-pointer pt-2">
            {isReg ? "Akoon ma leedahay? Soo gal" : "Is diiwaangeli (7 Maalmood Bilaash)"}
          </p>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center bg-slate-900 p-5 rounded-2xl border border-white/10">
          <div>
            <h1 className="text-xl font-bold text-emerald-400">{biz.business_name}</h1>
            <p className="text-sm text-slate-400">{biz.location} • {biz.subscription_status}</p>
          </div>
          <button onClick={() => { localStorage.removeItem("kaaliye_biz_email"); setBiz(null); }} className="text-sm bg-white/10 px-4 py-2 rounded-lg">Ka Bax</button>
        </div>
        <div className="bg-slate-900 border border-emerald-500/30 p-5 rounded-2xl space-y-3">
          <h2 className="font-bold text-emerald-400">WhatsApp Phone Number ID</h2>
          <div className="flex gap-3">
            <input type="text" placeholder="1530596156798187" value={phoneId} onChange={(e) => setPhoneId(e.target.value)} className="flex-1 p-3 rounded-xl bg-slate-800 border border-white/10" />
            <button onClick={saveWa} className="bg-emerald-500 text-slate-950 font-bold px-5 rounded-xl">Ku Xir</button>
          </div>
          {msg && <p className="text-emerald-400 text-sm">{msg}</p>}
        </div>
        <form onSubmit={onAdd} className="bg-slate-900 border border-white/10 p-6 rounded-2xl space-y-4">
          <h2 className="text-xl font-bold text-emerald-400">Ku Dar Dhar / Kabo</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input type="text" required placeholder="Magaca alaabta" value={name} onChange={(e) => setName(e.target.value)} className="p-3 rounded-xl bg-slate-800 border border-white/10" />
            <input type="number" required placeholder="Qiimaha ($)" value={price} onChange={(e) => setPrice(e.target.value)} className="p-3 rounded-xl bg-slate-800 border border-white/10" />
            <input type="number" placeholder="Gorgortanka ugu yar ($)" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="p-3 rounded-xl bg-slate-800 border border-white/10" />
          </div>
          <input type="text" placeholder="Faahfaahin" value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 border border-white/10" />
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-sm text-slate-400" />
          <button type="submit" disabled={loading} className="w-full bg-emerald-500 text-slate-950 font-bold py-3 rounded-xl">
            {loading ? "Waa la kaydinayaa..." : "+ Kaydi Alaabta"}
          </button>
        </form>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {items.map((p) => (
            <div key={p.id} className="bg-slate-900 border border-white/10 p-4 rounded-xl space-y-2">
              {p.image_url && <img src={p.image_url} alt={p.name} className="w-full h-40 object-cover rounded-lg" />}
              <div className="flex justify-between font-bold"><span>{p.name}</span><span className="text-emerald-400">${p.price}</span></div>
              <p className="text-xs text-slate-400">{p.description}</p>
              <button onClick={() => onDel(p.id)} className="text-xs text-red-400">Tirtir</button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
