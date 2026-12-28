export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-mono flex items-center justify-center">
      <div className="flex items-center gap-3 px-5 py-3 bg-[var(--surface)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--shadow-color)] text-xs uppercase tracking-[0.2em]">
        <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] animate-ping" />
        <span className="font-bold">LOADING_MODULE...</span>
      </div>
    </div>
  );
}
