import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "@/components/Navbar";
import Loader from "@/components/Loader";

interface Tradisi {
  id_tradisi: number;
  nama_tradisi: string;
  deskripsi: string;
  gambar: string;
  panorama: string;
  posisi_x: number;
  posisi_y: number;
  posisi_z: number;
}

interface Panorama {
  id_panorama: number;
  nama_lokasi: string;
  gambar: string;
  deskripsi: string;
}

const img = (name: string) => `/images/${encodeURIComponent(name)}`;

/** Builds a popup with textContent only, so text from the database can never inject HTML. */
function popup(opts: { title: string; text?: string; image?: string; actions: { label: string; secondary?: boolean; onClick: () => void }[] }) {
  const box = document.createElement("div");
  box.className = "vt-popup";
  box.setAttribute("role", "dialog");
  const h = document.createElement("h3");
  h.textContent = opts.title;
  box.appendChild(h);
  if (opts.image) {
    const i = document.createElement("img");
    i.src = opts.image;
    i.alt = opts.title;
    box.appendChild(i);
  }
  if (opts.text) {
    const p = document.createElement("p");
    p.textContent = opts.text;
    box.appendChild(p);
  }
  const row = document.createElement("div");
  row.className = "vt-actions";
  for (const a of opts.actions) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = a.label;
    if (a.secondary) b.className = "vt-secondary";
    b.addEventListener("click", a.onClick);
    row.appendChild(b);
  }
  box.appendChild(row);
  return box;
}

export default function Tour() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scenes, setScenes] = useState<Panorama[]>([]);
  const [current, setCurrent] = useState(0);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const viewerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const panosRef = useRef<any[]>([]);
  const popupsRef = useRef<HTMLElement[]>([]);

  const closePopups = useCallback(() => {
    popupsRef.current.forEach((p) => p.remove());
    popupsRef.current = [];
  }, []);

  const show = useCallback((el: HTMLElement) => {
    closePopups();
    document.body.appendChild(el);
    popupsRef.current.push(el);
  }, [closePopups]);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const THREE = await import("three");
        const PANOLENS = await import("panolens");
        const container = document.getElementById("panorama");
        if (!container) return;

        const [pRes, tRes] = await Promise.all([fetch("/api/panorama"), fetch("/api/tradisi")]);
        if (!pRes.ok || !tRes.ok) throw new Error("Data panorama atau tradisi tidak bisa dimuat.");
        const panoramas: Panorama[] = await pRes.json();
        const tradisi: Tradisi[] = await tRes.json();
        if (!alive) return;
        if (!panoramas.length) throw new Error("Belum ada panorama. Tambahkan dari halaman admin.");

        setScenes(panoramas);

        const viewer = new PANOLENS.Viewer({ container, autoRotate: true, autoRotateSpeed: 0.3, controlBar: true, cameraFov: 70 });
        viewerRef.current = viewer;

        const panos = panoramas.map((p, index) => {
          const pano = new PANOLENS.ImagePanorama(img(p.gambar));
          pano.addEventListener("enter", () => {
            setCurrent(index);
            closePopups();
          });

          for (const t of tradisi.filter((t) => t.panorama === p.gambar)) {
            const spot = new PANOLENS.Infospot(600, "/images/info.png");
            spot.position.set(t.posisi_x, t.posisi_y, t.posisi_z);
            spot.addHoverText(t.nama_tradisi, 60);
            spot.addEventListener("click", () =>
              show(popup({ title: t.nama_tradisi, text: t.deskripsi, image: img(t.gambar), actions: [{ label: "Tutup", secondary: true, onClick: closePopups }] }))
            );
            pano.add(spot);
          }

          viewer.add(pano);
          return pano;
        });
        panosRef.current = panos;

        // Arrows to the next location, looping back to the start.
        panos.forEach((pano, i) => {
          if (panos.length > 1) pano.link(panos[(i + 1) % panos.length], new THREE.Vector3(3000, 0, 500));
        });

        // Invitation to leave a testimonial at the last location.
        panos[panos.length - 1].addEventListener("enter", () => {
          setTimeout(() => {
            show(popup({
              title: "Terima kasih sudah berkeliling!",
              text: "Bagikan kesan Anda tentang tur ini.",
              actions: [
                { label: "Nanti saja", secondary: true, onClick: closePopups },
                { label: "Tulis testimoni", onClick: () => { closePopups(); router.push("/testimoni"); } },
              ],
            }));
          }, 1500);
        });

        setLoading(false);
        setTimeout(() => {
          window.dispatchEvent(new Event("resize"));
          viewer.update();
        }, 300);
      } catch (err) {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Terjadi kesalahan saat memuat tur.");
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
      viewerRef.current?.dispose?.();
      viewerRef.current = null;
      closePopups();
    };
  }, [router, closePopups, show]);

  const goTo = (i: number) => {
    const pano = panosRef.current[i];
    if (pano && viewerRef.current) viewerRef.current.setPanorama(pano);
  };

  const scene = scenes[current];

  return (
    <div className="relative min-h-screen bg-black">
      <Head><title>Tur 360° · Baruppu&apos;</title></Head>
      <Navbar overlay />
      {loading && <Loader />}
      {error && (
        <div className="absolute inset-0 z-40 grid place-items-center p-6 text-center text-white">
          <div className="max-w-md">
            <p className="font-display text-2xl font-bold">Tur belum bisa dimulai</p>
            <p className="mt-2 text-white/70">{error}</p>
          </div>
        </div>
      )}
      <div id="panorama" className="h-screen w-full" />

      {scene && (
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-40 mx-auto flex max-w-6xl flex-col gap-3 px-5 sm:bottom-16">
          <div className="pointer-events-auto max-w-md rounded-2xl bg-black/55 p-4 text-white backdrop-blur-md">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-ochre-300">Lokasi {current + 1} dari {scenes.length}</p>
            <p className="font-display text-xl font-bold">{scene.nama_lokasi}</p>
            {scene.deskripsi && <p className="mt-1 line-clamp-2 text-sm text-white/80">{scene.deskripsi}</p>}
          </div>
          {scenes.length > 1 && (
            <div className="pointer-events-auto flex gap-2 overflow-x-auto pb-1">
              {scenes.map((s, i) => (
                <button
                  key={s.id_panorama}
                  onClick={() => goTo(i)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold backdrop-blur-md transition ${
                    i === current ? "bg-toraja-600 text-white" : "bg-black/50 text-white/85 hover:bg-black/70"
                  }`}
                >
                  {i + 1}. {s.nama_lokasi}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
