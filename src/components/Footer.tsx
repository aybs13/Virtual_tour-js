export default function Footer() {
  return (
    <footer className="bg-ink py-10 text-sm text-stone-400">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6 px-5">
        <div>
          <p className="font-display text-lg font-bold text-white">Virtual Tour Baruppu&apos;</p>
          <p>Dibuat untuk Dinas Pariwisata Kabupaten Toraja Utara.</p>
        </div>
        <p>© {new Date().getFullYear()} · Tradisi Budaya Toraja</p>
      </div>
    </footer>
  );
}
