/**
 * components/ui/TooltipHost.jsx
 *
 * One subtle hover hint for the whole app. Mount <TooltipHost /> once (App
 * does this), then put `data-tip="Short sentence about what this does"` on any
 * element — usually a button whose effect isn't obvious from its label.
 *
 * It is one delegated listener and one floating element, so a tip is never
 * clipped by a card's overflow, and adding one costs a single attribute.
 * Keep the text to one short sentence, written as what the click will do.
 */
import React, { useEffect, useState } from "react";

const DELAY_MS = 350;

export default function TooltipHost() {
  const [tip, setTip] = useState(null); // { text, x, y, below }

  useEffect(() => {
    let timer = null;
    let current = null;
    const hide = () => { clearTimeout(timer); current = null; setTip(null); };

    const onOver = (e) => {
      const el = e.target instanceof Element ? e.target.closest("[data-tip]") : null;
      if (!el || el === current) return;
      clearTimeout(timer);
      current = el;
      timer = setTimeout(() => {
        if (!el.isConnected) return;
        const text = el.getAttribute("data-tip");
        if (!text) return;
        const r = el.getBoundingClientRect();
        const below = r.top < 56;
        setTip({ text, x: Math.min(Math.max(r.left + r.width / 2, 140), window.innerWidth - 140), y: below ? r.bottom + 8 : r.top - 8, below });
      }, DELAY_MS);
    };
    const onOut = (e) => {
      if (!current) return;
      const to = e.relatedTarget instanceof Element ? e.relatedTarget : null;
      if (to && current.contains(to)) return;
      hide();
    };

    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("mousedown", hide);
    document.addEventListener("scroll", hide, true);
    window.addEventListener("blur", hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("mousedown", hide);
      document.removeEventListener("scroll", hide, true);
      window.removeEventListener("blur", hide);
    };
  }, []);

  if (!tip) return null;
  return (
    <div
      role="tooltip"
      style={{
        position: "fixed", left: tip.x, top: tip.y, zIndex: 10001,
        transform: tip.below ? "translateX(-50%)" : "translate(-50%, -100%)",
        maxWidth: 260, padding: "6px 10px", borderRadius: 8,
        background: "rgba(24,24,27,0.94)", color: "#fff",
        fontSize: 12, lineHeight: 1.4, fontWeight: 500, textAlign: "center",
        boxShadow: "0 4px 14px rgba(0,0,0,0.22)", pointerEvents: "none",
      }}
    >
      {tip.text}
    </div>
  );
}
