"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, CheckCircle2, AlertCircle } from "lucide-react";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function PushAlertsCard() {
  const [supported, setSupported] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string>("");

  useEffect(() => {
    let ignore = false;
    async function checkStatus() {
      const canUsePush =
        typeof window !== "undefined" &&
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;
      if (!canUsePush) return;

      try {
        const res = await fetch("/api/push/subscribe", { cache: "no-store" });
        const json = await res.json();
        if (!ignore && json.success && json.configured && json.publicKey) {
          setSupported(true);
          setConfigured(true);
          setPublicKey(json.publicKey);
          const reg = await navigator.serviceWorker.ready;
          const existing = await reg.pushManager.getSubscription();
          if (!ignore) {
            setSubscribed(Boolean(existing));
          }
        }
      } catch {
        // Ignore if offline or browser blocks SW registration
      }
    }
    checkStatus();
    return () => {
      ignore = true;
    };
  }, []);

  if (!supported || !configured || !publicKey) {
    return null;
  }

  const handleEnablePush = async () => {
    setBusy(true);
    setFeedback("");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setFeedback(
          "Notifications blocked in browser settings. Please allow notifications to receive class updates."
        );
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      const subscription =
        (await reg.pushManager.getSubscription()) ||
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        }));

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: subscription.toJSON() }),
      });
      const json = await res.json();
      if (json.success) {
        setSubscribed(true);
        setFeedback("Push alerts active! You'll get instant alerts for new Notes, Projects & Attendance PIN.");
      } else {
        setFeedback(json.message || "Could not enable push alerts.");
      }
    } catch {
      setFeedback("Failed to enable push notifications on this browser.");
    } finally {
      setBusy(false);
    }
  };

  const handleDisablePush = async () => {
    setBusy(true);
    setFeedback("");
    try {
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      const endpoint = existing?.endpoint;
      if (existing) {
        await existing.unsubscribe();
      }
      await fetch("/api/push/subscribe", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint }),
      });
      setSubscribed(false);
      setFeedback("Push notifications turned off for this device.");
    } catch {
      setFeedback("Could not turn off notifications.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
      <div className="flex items-start gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
            subscribed ? "bg-emerald-50 text-emerald-700" : "bg-[#fcf9f0] text-[#8c6a0f]"
          }`}
        >
          {subscribed ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
        </div>
        <div className="text-xs">
          <div className="font-bold text-[#0a1128] flex items-center gap-1.5">
            <span>Class Push Notifications</span>
            {subscribed && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-3 h-3" /> Active
              </span>
            )}
          </div>
          <p className="text-[#64748b] mt-0.5">
            {feedback ||
              (subscribed
                ? "Instant alerts enabled for Daily Notes, Projects, Notices & Attendance PIN."
                : "Get instant phone/desktop alerts whenever your faculty uploads Notes or Projects.")}
          </p>
          {feedback && feedback.includes("blocked") && (
            <p className="text-red-600 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {feedback}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={subscribed ? handleDisablePush : handleEnablePush}
        className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex-shrink-0 cursor-pointer ${
          subscribed
            ? "bg-[#f1f5f9] hover:bg-red-50 text-[#475569] hover:text-red-700"
            : "btn-primary"
        }`}
      >
        {busy ? "Please wait..." : subscribed ? "Turn Off Alerts" : "Enable Push Alerts"}
      </button>
    </div>
  );
}
