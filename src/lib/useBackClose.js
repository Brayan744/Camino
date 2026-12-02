"use client";
import { useEffect, useRef } from "react";

// Hace que el botón "atrás" cierre una capa (chat, ventana, visor) en vez de salir de la pantalla.
export function useBackClose(active, onClose) {
  const cb = useRef(onClose);
  cb.current = onClose;
  useEffect(() => {
    if (!active) return;
    const id = Math.random().toString(36).slice(2);
    window.history.pushState({ ...(window.history.state || {}), bc: id }, "");
    let popped = false;
    const onPop = () => {
      popped = true;
      cb.current && cb.current();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (popped) return;
      if (window.__skipBack) {
        window.__skipBack = false;
        return;
      }
      if (window.history.state && window.history.state.bc === id) window.history.back();
    };
  }, [active]);
}
