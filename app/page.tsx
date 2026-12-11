import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <header className="max-w-5xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center font-bold text-slate-950 text-xl">K</div>
          <span className="text-xl font-bold">Kaaliye AI</span>
        </div>
        <Link href="/dashboard" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl">
          Gal Dashboard-ka
        </Link>
      </header>

      <section className="max-w-3xl mx-auto px-6 py-16 text-center space-y-6">
        <span className="inline-block bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm px-4 py-1.5 rounded-full">
          Kaaliyaha Dukaamada Dharka &amp; Kabaha (WhatsApp AI)
        </span>
        <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
          U Iibi Dharka &amp; Kabaha <span className="text-emerald-400">24 Saac</span> Adigoon Hurdo Seegin
        </h1>
        <p className="text-slate-300 text-lg">
          Kaaliye AI wuxuu macaamiishaada WhatsApp-ka u diraa sawirrada dharka iyo kabaha, wuu la gorgortamaa ilaa qiimaha aad u ogolaato, wuxuuna kuu soo gudbiyaa dalabka!
        </p>
        <div className="bg-slate-900 border border-emerald-500/30 p-5 rounded-2xl max-w-md mx-auto text-sm space-y-1">
          <p className="text-emerald-400 font-bold text-base">Qiimo Dhimis Soo-Jiidasho ah!</p>
          <p className="text-slate-300">7 Maalmood oo Tijaabo Bilaash ah</p>
          <p className="text-white font-semibold">3-da Bilood ee Ugu Horreysa: $10/bishii (Kadib $40/bishii)</p>
        </div>
        <div className="pt-2">
          <Link href="/dashboard" className="inline-block bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg px-8 py-4 rounded-2xl">
            Fur Akoonka Dukaankaaga Hadda →
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 py-6 text-center text-slate-400 text-sm">
        © 2026 Kaaliye AI — Dhar &amp; Kabo • ZAAD: 0634509864 | eDahab: 0654509864
      </footer>
    </main>
  );
}
