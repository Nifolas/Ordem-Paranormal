"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function RouteProgressBar() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    setProgress(35);
    const t1 = window.setTimeout(() => setProgress(82), 90);
    const t2 = window.setTimeout(() => setProgress(100), 220);
    const t3 = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 380);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="vera-no-print pointer-events-none fixed inset-x-0 top-0 z-[200] h-[2px] bg-transparent"
    >
      <div
        className="h-full transition-all duration-200 ease-out"
        style={{
          width: `${progress}%`,
          backgroundColor: "var(--accent-primary)",
          boxShadow: "0 0 8px var(--accent-primary)",
        }}
      />
    </div>
  );
}
