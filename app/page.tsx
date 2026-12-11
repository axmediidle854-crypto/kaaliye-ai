import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white flex flex-col justify-between">
      <header className="max-w-6xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center font-bold text-slate-950 text-xl">
            K
          </div>
          <span className="text-xl font-bold">Kaaliye AI</span>
        </div>
        <Link
          href="/dashboard"
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-5 py-2.5 rounded-xl transition"
        >
          Gal Dashboard-ka
        </Link>
      </header>

      <section className="max-w-4xl mx-auto px-6 py-20 text-center space-y-8">
        <span className="inline-block bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm px-4 py-1.5 rounded-full">
          Kaaliyaha Ganacsiga ee WhatsApp-ka &amp; AI
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
          U Adeeg Macaamiishaada <span className="text-emerald-400">24 Saac</span> Adigoon Hurdo Seegin
        </h1>
        <p className="text-lg text-slate-300 max-w-2xl mx-auto">
          Kaaliye AI wuxuu si otomaatig ah uga jawaabaa su&apos;aalaha macaamiisha WhatsApp-ka, wuxuuna u diraa sawirrada iyo qiimaha adeeggaaga (Huteelo, Dhar, Elektaroonik, Maqaayado).
        </p>
        <div className="pt-4">
          <Link
            href="/dashboard"
            className="inline-block bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg px-8 py-4 rounded-2xl transition"
          >
            Maamul Ganacsigaaga (Dashboard) →
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 py-6 text-center text-slate-400 text-sm">
        © 2026 Kaaliye AI — Hargeysa &amp; Geeska Afrika.
      </footer>
    </main>
  );
}
