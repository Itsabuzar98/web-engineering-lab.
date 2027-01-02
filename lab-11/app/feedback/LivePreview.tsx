"use client";

import { useEffect, useRef } from "react";

export default function LivePreview() {
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (previewRef.current) {
      previewRef.current.textContent = "Live Preview Content";
    }
  }, []);

  return (
    <div>
      <h2>Live Preview</h2>
      <div ref={previewRef}></div>
    </div>
  );
}
