import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white flex flex-col justify-between">
      {/* Header */}
      <header className="max-w-6xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center font-bold text-slate-950 text-xl shadow-lg shadow-emerald-500/30">
            K
          </div>
          <span className="text-xl font-bold tracking-tight">Kaaliye AI</span>
        </div>
        <Link
          href="/dashboard"
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-5 py-2.5 rounded-xl transition shadow-md"
        >
          Gal Dashboard-ka
        </Link>
      </header>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center space-y-8">
        <span className="inline-block bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm font-medium px-4 py-1.5 rounded-full">
          Kaaliyaha Ganacsiga ee WhatsApp-ka & AI
        </span>

        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
          U Adeeg Macaamiishaada <span className="text-emerald-400">24 Saac</span> Adigoon Hurdo Seegin
        </h1>

        <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Kaaliye AI wuxuu si otomaatig ah uga jawaabaa su&apos;aalaha macaamiisha WhatsApp-ka, wuxuuna u diraa sawirrada iyo qiimaha alaabtaada ku jirta bakhaarka.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg px-8 py-4 rounded-2xl transition shadow-xl shadow-emerald-500/25"
          >
            Maamul Alaabta (Dashboard) →
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 pt-14 text-left">
          <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
            <h3 className="font-bold text-lg text-emerald-400 mb-2">Jawaab Degdeg ah</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Macaamiishu waxay helayaan qiimaha iyo faahfaahinta alaabta ilbiriqsiyo gudahood iyagoo isticmaalaya Af-Soomaali dabiici ah.
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
            <h3 className="font-bold text-lg text-emerald-400 mb-2">Dirista Sawirrada</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Marka macmiilku weydiiyo alaab gaar ah, AI-gu wuxuu si toos ah WhatsApp-ka ugu dirayaa sawirka rasmiga ah ee alaabtaas.
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
            <h3 className="font-bold text-lg text-emerald-400 mb-2">Maamul Fudud</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Ku dar alaab cusub, beddel qiimaha, ama soo geli sawirro adigoo isticmaalaya Dashboard-kaaga meel kasta oo aad joogto.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-slate-400 text-sm">
        © {new Date().getFullYear()} Kaaliye AI — Hargeysa & Geeska Afrika. Dhammaan xuquuqdu way dhowran tahay.
      </footer>
    </main>
  );
}
