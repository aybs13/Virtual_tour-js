export default function Loader() {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-ink text-white" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-ochre-400" />
        <p className="text-sm text-white/70">Memuat panorama…</p>
      </div>
    </div>
  );
}
