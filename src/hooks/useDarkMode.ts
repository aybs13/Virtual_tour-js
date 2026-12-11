import { useEffect, useState } from "react";

/** Dark mode stored in localStorage, shared by every navbar. */
export function useDarkMode() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("darkMode", String(next));
    } catch {}
  };

  return { dark, toggle };
}
