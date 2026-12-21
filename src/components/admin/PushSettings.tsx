"use client";

import { useEffect, useState } from "react";
import { pushRemoveAction, pushStatusAction, pushSubscribeAction } from "@/app/(admin)/admin/actions";
import { tr, type Lang } from "@/lib/admin/lang";
import styles from "./admin.module.css";
import { registerAdminWorker } from "./ServiceWorker";

type State = "loading" | "unsupported" | "denied" | "off" | "on" | "error";

const TEXT: Record<State, string> = {
  loading: "Wird geprüft …",
  unsupported: "Dieser Browser kann hier keine Benachrichtigungen empfangen. Am iPhone zuerst zum Home-Bildschirm hinzufügen (Anleitung unten).",
  denied: "Benachrichtigungen sind für diese Seite blockiert. Bitte erlauben Sie sie in den Einstellungen des Geräts oder Browsers.",
  off: "Auf diesem Gerät ausgeschaltet.",
  on: "Auf diesem Gerät eingeschaltet.",
  error: "Das hat nicht geklappt. Bitte versuchen Sie es erneut.",
};

const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const keyBytes = (key: string) => {
  const raw = atob(key.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(key.length / 4) * 4, "="));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

async function currentSubscription() {
  await registerAdminWorker();
  const registration = await navigator.serviceWorker.ready;
  return { registration, subscription: await registration.pushManager.getSubscription() };
}

async function check(): Promise<State> {
  if (!supported()) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  const { subscription } = await currentSubscription();
  return subscription && (await pushStatusAction(subscription.endpoint)) ? "on" : "off";
}

/** Benachrichtigungen für dieses Gerät ein- und ausschalten. */
export default function PushSettings({ publicKey, lang }: { publicKey: string; lang: Lang }) {
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    check().then(setState, () => setState("error"));
  }, []);

  const run = async (work: () => Promise<State>) => {
    setBusy(true);
    try {
      setState(await work());
    } catch {
      setState("error");
    }
    setBusy(false);
  };

  const activate = () =>
    run(async () => {
      // zuerst fragen: iPhone erlaubt die Abfrage nur direkt nach dem Antippen
      if ((await Notification.requestPermission()) !== "granted") return Notification.permission === "denied" ? "denied" : "off";
      const { registration, subscription } = await currentSubscription();
      await subscription?.unsubscribe(); // eine alte Anmeldung kann zu einem früheren Schlüssel gehören
      const fresh = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) });
      return (await pushSubscribeAction(fresh.toJSON())) ? "on" : "error";
    });

  const deactivate = () =>
    run(async () => {
      const { subscription } = await currentSubscription();
      if (subscription) {
        await pushRemoveAction(subscription.endpoint);
        await subscription.unsubscribe();
      }
      return "off";
    });

  return (
    <>
      <p role="status">{tr(lang, TEXT[state])}</p>
      {state === "on" ? (
        <button type="button" className={styles.secondary} onClick={deactivate} disabled={busy}>
          {tr(lang, "Benachrichtigungen deaktivieren")}
        </button>
      ) : (
        (state === "off" || state === "error") && (
          <button type="button" className={styles.primary} onClick={activate} disabled={busy}>
            {tr(lang, "Benachrichtigungen aktivieren")}
          </button>
        )
      )}
    </>
  );
}
