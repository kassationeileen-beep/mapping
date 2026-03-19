export default function GraphLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <header className="flex items-center gap-4 px-5 py-3 bg-slate-900 border-b border-slate-700 shrink-0">
        <a href="/" className="text-slate-400 hover:text-white text-sm transition-colors">
          ← Home
        </a>
        <h1 className="text-sm font-semibold text-white tracking-wide">
          GBA Tech Ecosystem Graph
        </h1>
        <div className="ml-auto flex items-center gap-3 text-xs text-slate-500">
          <span>Drag to pan · Scroll to zoom · Click node to inspect</span>
        </div>
      </header>

      {/* Graph area fills remaining height */}
      <div className="flex flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
