import { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import toast, { Toaster } from "react-hot-toast";
import { ChevronLeft, ChevronRight, Send, Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Testimoni {
  id_testimoni: number;
  nama: string;
  komentar: string;
  rating: number;
  feedback_admin: string | null;
  created_at: string;
}

const PER_PAGE = 6;

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${value} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} size={size} className={s <= value ? "fill-ochre-400 text-ochre-400" : "text-stone-300 dark:text-stone-600"} />
      ))}
    </span>
  );
}

export default function TestimoniPage() {
  const [items, setItems] = useState<Testimoni[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ nama: "", komentar: "", rating: 5 });

  const load = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/testimoni?page=${p}&limit=${PER_PAGE}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setItems(data.data ?? []);
      setTotal(data.total ?? 0);
    } catch {
      toast.error("Gagal memuat testimoni");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page);
  }, [page, load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/testimoni", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Gagal mengirim testimoni");
      toast.success("Terima kasih atas testimoni Anda!");
      setForm({ nama: "", komentar: "", rating: 5 });
      if (page === 1) load(1);
      else setPage(1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengirim testimoni");
    } finally {
      setSending(false);
    }
  };

  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <>
      <Head><title>Testimoni · Virtual Tour Baruppu&apos;</title></Head>
      <Toaster position="top-center" />
      <Navbar />
      <main className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[380px_1fr]">
        <section>
          <p className="eyebrow">Testimoni</p>
          <h1 className="mt-2 font-display text-4xl font-bold">Kesan para penjelajah</h1>
          <p className="mt-3 text-stone-600 dark:text-stone-400">Sudah mencoba tur 360°? Ceritakan pengalaman Anda untuk membantu pengunjung lain.</p>

          <form onSubmit={submit} className="card mt-8 space-y-4 p-6 lg:sticky lg:top-24">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Nama</span>
              <input className="field" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} minLength={2} maxLength={80} required placeholder="Nama Anda" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Testimoni</span>
              <textarea className="field min-h-28" value={form.komentar} onChange={(e) => setForm({ ...form, komentar: e.target.value })} minLength={5} maxLength={1000} required placeholder="Apa yang paling berkesan?" />
            </label>
            <fieldset>
              <legend className="mb-1 text-sm font-semibold">Penilaian</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" onClick={() => setForm({ ...form, rating: s })} aria-label={`${s} bintang`} aria-pressed={form.rating === s} className="rounded p-0.5 transition hover:scale-110">
                    <Star size={28} className={s <= form.rating ? "fill-ochre-400 text-ochre-400" : "text-stone-300 dark:text-stone-600"} />
                  </button>
                ))}
              </div>
            </fieldset>
            <button type="submit" disabled={sending} className="btn-primary w-full">
              <Send size={16} /> {sending ? "Mengirim…" : "Kirim testimoni"}
            </button>
          </form>
        </section>

        <section aria-live="polite">
          <p className="mb-4 text-sm text-stone-500">{total} testimoni</p>
          {loading ? (
            <div className="grid gap-4">{[0, 1, 2].map((i) => <div key={i} className="card h-32 animate-pulse" />)}</div>
          ) : !items.length ? (
            <div className="card p-10 text-center text-stone-500">Belum ada testimoni. Jadilah yang pertama!</div>
          ) : (
            <div className="grid gap-4">
              {items.map((t) => (
                <article key={t.id_testimoni} className="card p-6">
                  <header className="flex items-start gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-toraja-600 font-bold text-white">{initials(t.nama)}</div>
                    <div className="flex-1">
                      <h2 className="font-bold">{t.nama}</h2>
                      <Stars value={t.rating} />
                    </div>
                    <time className="text-xs text-stone-500" dateTime={t.created_at}>
                      {new Date(t.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </time>
                  </header>
                  <p className="mt-3 whitespace-pre-line text-stone-700 dark:text-stone-300">{t.komentar}</p>
                  {t.feedback_admin && (
                    <div className="mt-4 rounded-xl border-l-4 border-ochre-400 bg-ochre-50 p-3 text-sm dark:bg-ochre-900/20">
                      <p className="font-semibold text-toraja-700 dark:text-ochre-300">Balasan pengelola</p>
                      <p className="text-stone-700 dark:text-stone-300">{t.feedback_admin}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {pages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Halaman testimoni">
              <button className="btn-ghost px-3 py-2" disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Sebelumnya"><ChevronLeft size={18} /></button>
              <span className="text-sm text-stone-600 dark:text-stone-400">Halaman {page} dari {pages}</span>
              <button className="btn-ghost px-3 py-2" disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Berikutnya"><ChevronRight size={18} /></button>
            </nav>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
