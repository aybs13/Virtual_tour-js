import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Compass, Info, Smartphone } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const TRADISI = [
  {
    img: "/images/manene.jpg",
    title: "Ma'nene'",
    text: "Setiap beberapa tahun, keluarga di Baruppu' membersihkan dan mengganti pakaian jenazah leluhur sebagai bentuk kasih yang tidak putus oleh kematian.",
  },
  {
    img: "/images/mangrara.jpg",
    title: "Mangrara Banua",
    text: "Upacara syukur saat Tongkonan selesai dibangun atau dipugar, ditandai doa adat, tarian, dan jamuan untuk seluruh rumpun keluarga.",
  },
  {
    img: "/images/hero-tongkonan.jpg",
    title: "Tongkonan",
    text: "Rumah adat beratap perahu yang menjadi pusat keluarga besar. Ukiran pa'ssura' di dindingnya menyimpan pesan tentang hidup dan alam.",
  },
];

const fade = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } };

export default function Home() {
  return (
    <>
      <header className="relative min-h-[92vh] overflow-hidden text-white">
        <Image src="/images/hero-tongkonan.jpg" alt="Deretan Tongkonan di Toraja Utara" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/35 to-black/85" />
        <Navbar overlay />
        <div className="relative z-10 mx-auto flex min-h-[92vh] max-w-6xl flex-col justify-end px-5 pb-20">
          <motion.div {...fade} className="max-w-2xl">
            <p className="eyebrow !text-ochre-300">Baruppu&apos; · Toraja Utara</p>
            <h1 className="mt-3 font-display text-5xl font-bold leading-[1.05] md:text-7xl">Masuki tradisi Toraja dalam 360°.</h1>
            <p className="mt-5 text-lg text-white/85 md:text-xl">
              Jelajahi Tongkonan dan ritual adat Baruppu&apos; dari mana saja. Geser panorama, sentuh titik informasi, dan dengarkan cerita di balik setiap tradisi.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tour" className="btn-primary text-base">Mulai tur virtual <ArrowRight size={18} /></Link>
              <Link href="#tradisi" className="btn-light text-base">Kenali tradisinya</Link>
            </div>
          </motion.div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-6 px-5 py-20 md:grid-cols-3">
          {[
            { Icon: Compass, t: "Bergerak bebas", d: "Seret atau gerakkan ponsel untuk melihat ke segala arah, lalu pindah antar lokasi dengan satu sentuhan." },
            { Icon: Info, t: "Titik cerita", d: "Ikon informasi di dalam panorama membuka penjelasan dan foto tiap tradisi tepat di tempatnya." },
            { Icon: Smartphone, t: "Di perangkat apa pun", d: "Berjalan di ponsel, tablet, dan laptop tanpa aplikasi tambahan." },
          ].map(({ Icon, t, d }, i) => (
            <motion.div key={t} {...fade} transition={{ duration: 0.5, delay: i * 0.1 }} className="card p-6">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-ochre-100 text-toraja-600 dark:bg-ochre-900/40 dark:text-ochre-300"><Icon size={22} /></div>
              <h2 className="text-lg font-bold">{t}</h2>
              <p className="mt-1 text-stone-600 dark:text-stone-400">{d}</p>
            </motion.div>
          ))}
        </section>

        <section id="tradisi" className="border-y border-stone-200 bg-white py-20 dark:border-stone-800 dark:bg-stone-950">
          <div className="mx-auto max-w-6xl px-5">
            <p className="eyebrow">Yang akan Anda temui</p>
            <h2 className="mt-2 max-w-2xl font-display text-3xl font-bold md:text-4xl">Tradisi yang masih hidup di Baruppu&apos;</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TRADISI.map((t, i) => (
                <motion.article key={t.title} {...fade} transition={{ duration: 0.5, delay: i * 0.1 }} className="card overflow-hidden">
                  <div className="relative aspect-[4/3]">
                    <Image src={t.img} alt={t.title} fill className="object-cover" sizes="(min-width: 768px) 33vw, 100vw" />
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-xl font-bold">{t.title}</h3>
                    <p className="mt-2 text-stone-600 dark:text-stone-400">{t.text}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="card grid items-center gap-8 overflow-hidden p-8 md:grid-cols-[1.2fr_1fr] md:p-12">
            <div>
              <p className="eyebrow">Siap berangkat?</p>
              <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">Mulai dari halaman Tongkonan.</h2>
              <p className="mt-3 text-stone-600 dark:text-stone-400">Tur dimulai di pelataran Tongkonan Baruppu&apos;. Di akhir perjalanan, bagikan kesan Anda lewat testimoni.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/tour" className="btn-primary">Mulai tur <ArrowRight size={18} /></Link>
                <Link href="/testimoni" className="btn-ghost">Baca testimoni</Link>
              </div>
            </div>
            <div className="relative aspect-video overflow-hidden rounded-2xl">
              <Image src="/images/panorama2.png" alt="Cuplikan panorama Baruppu'" fill className="object-cover" sizes="(min-width: 768px) 40vw, 100vw" />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
