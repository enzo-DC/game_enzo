"use client";

import { useState, useSyncExternalStore } from "react";
import { Modal } from "@/ui/shared/Modal";

type Device = "installed" | "ios" | "other";

function detect(): Device {
  const standalone =
    matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (standalone) return "installed";
  // Un iPad récent se présente comme un Mac, mais avec un écran tactile.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "other";
}

const never = () => () => {};

export function InstallHelp() {
  const device = useSyncExternalStore<Device>(never, detect, () => "installed");
  const [open, setOpen] = useState(false);
  if (device === "installed") return null;

  return (
    <>
      <button type="button" className="btn btn-wide btn-quiet" onClick={() => setOpen(true)}>
        Installer sur le téléphone
      </button>
      {open && (
        <Modal title="Installer l’app" onClose={() => setOpen(false)}>
          {device === "ios" ? (
            <p>Dans Safari, touche le bouton Partager, puis « Sur l’écran d’accueil ».</p>
          ) : (
            <p>Ouvre le menu du navigateur, puis touche « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p>
          )}
          <p>Ouvre ensuite l’app une première fois avec internet, puis ajoute les joueurs dedans.</p>
          <button type="button" className="btn btn-wide" onClick={() => setOpen(false)}>Compris</button>
        </Modal>
      )}
    </>
  );
}
