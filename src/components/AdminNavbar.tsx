import Link from "next/link";
import { useRouter } from "next/router";
import { LayoutDashboard, Image as ImageIcon, MapPin, MessageSquare, LogOut, Moon, Sun, ExternalLink } from "lucide-react";
import Logo from "./Logo";
import { useDarkMode } from "@/hooks/useDarkMode";
import { useAdmin } from "@/hooks/useAdmin";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/panorama", label: "Panorama", Icon: ImageIcon },
  { href: "/admin/tradisi", label: "Tradisi", Icon: MapPin },
  { href: "/admin/testimoni", label: "Testimoni", Icon: MessageSquare },
];

/** Admin navigation. Also redirects to the login page when the session is missing. */
export default function AdminNavbar() {
  const { pathname, replace } = useRouter();
  const { dark, toggle } = useDarkMode();
  const { admin } = useAdmin(true);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    replace("/admin/login");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-stone-800 bg-ink text-stone-200">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5">
        <Link href="/admin/dashboard" className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <Logo className="h-8 w-8 text-white" /> Admin
        </Link>
        <div className="flex flex-1 gap-1 overflow-x-auto">
          {LINKS.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
                pathname.startsWith(href) ? "bg-toraja-600 text-white" : "text-stone-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={16} /> <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
        </div>
        <span className="hidden text-sm text-stone-400 lg:inline">{admin}</span>
        <Link href="/" className="rounded-lg p-2 hover:bg-white/10" aria-label="Lihat situs"><ExternalLink size={18} /></Link>
        <button onClick={toggle} className="rounded-lg p-2 hover:bg-white/10" aria-label="Ganti tema">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
        <button onClick={logout} className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold hover:bg-white/10">
          <LogOut size={16} /> <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </nav>
  );
}
