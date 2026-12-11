import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import Logo from "@/components/Logo";
import { useAdmin } from "@/hooks/useAdmin";

export default function AdminLogin() {
  const router = useRouter();
  const { admin } = useAdmin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Already signed in: go straight to the dashboard.
  useEffect(() => {
    if (admin) router.replace("/admin/dashboard");
  }, [admin, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Login gagal");
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <Head><title>Masuk Admin · Virtual Tour Baruppu&apos;</title></Head>
      <div className="relative hidden bg-[url('/images/mangrara.jpg')] bg-cover bg-center lg:block">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
        <div className="absolute bottom-0 p-12 text-white">
          <p className="eyebrow !text-ochre-300">Panel pengelola</p>
          <p className="mt-2 font-display text-4xl font-bold">Kelola panorama, tradisi, dan testimoni.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold"><Logo className="h-9 w-9 text-ink dark:text-stone-100" /> Baruppu&apos; 360</Link>
          <div>
            <h1 className="font-display text-3xl font-bold">Masuk admin</h1>
            <p className="mt-1 text-stone-600 dark:text-stone-400">Gunakan akun pengelola Anda.</p>
          </div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Username</span>
            <input className="field" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Password</span>
            <input className="field" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? "Memproses…" : "Masuk"}</button>
        </form>
      </div>
    </div>
  );
}
