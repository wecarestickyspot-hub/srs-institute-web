"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function subscribeNoop() {
  return () => {};
}

export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Non-fatal in unsupported / private browsing modes
    });
  }, []);

  return null;
}

export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installedNow, setInstalledNow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const isStandalone = useSyncExternalStore(
    subscribeNoop,
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator &&
        Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)),
    () => false
  );

  const isIos = useSyncExternalStore(
    subscribeNoop,
    () => /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase()),
    () => false
  );

  useEffect(() => {
    if (typeof window === "undefined" || isStandalone) return;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalledNow(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [isStandalone]);

  if (isStandalone || installedNow || dismissed) return null;
  if (!deferredPrompt && !isIos) return null;

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstalledNow(true);
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="rounded-2xl bg-[#0a1128] text-white p-4 border border-[#c59b27]/40 shadow-lg flex items-center justify-between gap-3 print:hidden">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#c59b27]/20 border border-[#c59b27]/40 flex items-center justify-center text-[#dfb743] flex-shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-extrabold text-white">Install SRS Student App</p>
          {deferredPrompt ? (
            <p className="text-[11px] text-[#cbd5e1] mt-0.5">
              Add to your home screen for 1-tap daily attendance & course access.
            </p>
          ) : (
            <p className="text-[11px] text-[#cbd5e1] mt-0.5">
              On iPhone: tap <span className="font-bold text-[#dfb743]">Share</span> →{" "}
              <span className="font-bold text-[#dfb743]">Add to Home Screen</span>.
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#c59b27] hover:bg-[#dfb743] text-[#0a1128] text-xs font-bold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install prompt"
          className="p-1.5 text-[#94a3b8] hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
