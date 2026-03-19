import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center bg-slate-950 gap-6 p-8">
      <div className="text-center max-w-xl">
        <h1 className="text-4xl font-bold text-white mb-3">
          GBA Tech Ecosystem
        </h1>
        <p className="text-slate-400 text-lg">
          Interactive graph visualization of companies, institutions, and people
          in the Greater Bay Area tech ecosystem.
        </p>
      </div>

      <div className="flex gap-4">
        <Link
          href="/graph"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-colors"
        >
          Open Graph →
        </Link>
        <Link
          href="/graph?private=true"
          className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors"
        >
          🔒 Private Mode
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-6 mt-8 text-sm text-slate-400 max-w-2xl">
        <div className="bg-slate-900 rounded-lg p-4">
          <p className="text-2xl font-bold text-blue-400 mb-1">●◆▲</p>
          <p className="font-medium text-slate-300 mb-1">Node Shapes</p>
          <p>Circle = Company · Diamond = Institution · Triangle = Person</p>
        </div>
        <div className="bg-slate-900 rounded-lg p-4">
          <p className="text-2xl font-bold mb-1">
            <span className="text-blue-400">■</span>
            <span className="text-orange-400">■</span>
            <span className="text-purple-400">■</span>
            <span className="text-gray-400">■</span>
          </p>
          <p className="font-medium text-slate-300 mb-1">Sector Colors</p>
          <p>AI · Advanced Mfg · Both · Other</p>
        </div>
        <div className="bg-slate-900 rounded-lg p-4">
          <p className="text-2xl font-bold text-yellow-300 mb-1">✦</p>
          <p className="font-medium text-slate-300 mb-1">Glow = Recent Funding</p>
          <p>Bright glow = funded within 6 months. Fades over 2 years.</p>
        </div>
      </div>
    </main>
  );
}
