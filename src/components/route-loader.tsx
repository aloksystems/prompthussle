"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function RouteLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const previousKey = useRef("");

  useEffect(() => {
    const key = `${pathname}${searchParams?.toString() ?? ""}`;
    if (previousKey.current && previousKey.current !== key) {
      setVisible(true);
      const timer = window.setTimeout(() => setVisible(false), 700);
      previousKey.current = key;
      return () => window.clearTimeout(timer);
    }
    previousKey.current = key;
  }, [pathname, searchParams]);

  if (!visible) return null;
  return <div aria-hidden className="route-loader" />;
}
