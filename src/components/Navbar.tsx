import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import Logo from "./Logo";
import { useDarkMode } from "@/hooks/useDarkMode";
import { useAdmin } from "@/hooks/useAdmin";

const LINKS = [
  { href: "/tour", label: "Tur 360°" },
  { href: "/#tradisi", label: "Tradisi" },
  { href: "/testimoni", label: "Testimoni" },
];

export default function Navbar({ overlay = false }: { overlay?: boolean }) {
  const { dark, toggle } = useDarkMode();
  const { admin } = useAdmin();
  const [open, setOpen] = useState(false);
  const { pathname } = useRouter();

  const base = overlay
    ? "absolute inset-x-0 top-0 z-50 text-white"
    : "sticky top-0 z-50 border-b border-stone-200/70 bg-[#faf7f2]/85 backdrop-blur-md dark:border-stone-800 dark:bg-[#120d0b]/85";

  const links = admin ? [...LINKS, { href: "/admin/dashboard", label: "Admin" }] : LINKS;

  return (
    <nav className={base}>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold">
          <Logo className={`h-9 w-9 ${overlay ? "text-white" : "text-ink dark:text-stone-100"}`} />
          Baruppu&apos; 360
        </Link>
        <div className="hidden flex-1 gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                pathname === l.href
                  ? overlay ? "bg-white/15" : "bg-white text-ink shadow-sm dark:bg-stone-900 dark:text-stone-100"
                  : overlay ? "text-white/85 hover:bg-white/10" : "text-stone-600 hover:text-ink dark:text-stone-300 dark:hover:text-white"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label={dark ? "Mode terang" : "Mode gelap"}
            className={`rounded-lg p-2 transition ${overlay ? "hover:bg-white/10" : "hover:bg-white dark:hover:bg-stone-900"}`}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {pathname !== "/tour" && (
            <Link href="/tour" className="btn-primary hidden px-4 py-2 text-sm sm:inline-flex">
              Mulai tur
            </Link>
          )}
          <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="mx-4 mb-3 flex flex-col gap-1 rounded-2xl bg-white p-3 text-ink shadow-lg dark:bg-stone-900 dark:text-stone-100 md:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 font-semibold hover:bg-stone-100 dark:hover:bg-stone-800">
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
