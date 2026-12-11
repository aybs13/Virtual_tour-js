import { useEffect, useState } from "react";
import { useRouter } from "next/router";

/**
 * Asks the server whether the httpOnly admin cookie is valid.
 * With `required`, sends visitors without a session to the login page.
 */
export function useAdmin(required = false) {
  const router = useRouter();
  const [admin, setAdmin] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/admin/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        setAdmin(d?.username ?? null);
        setChecked(true);
        if (required && !d?.username) router.replace("/admin/login");
      })
      .catch(() => alive && setChecked(true));
    return () => {
      alive = false;
    };
  }, [required, router]);

  return { admin, checked };
}
