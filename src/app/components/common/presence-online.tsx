/**
 * Ce composant sert à indiquer au serveur qu’un utilisateur est en ligne tant qu’il a la page ouverte et qu’il est connecté.
 */

"use client";

import { useSession } from "next-auth/react";

import { useEffect } from "react";

export function PresenceOnline() {
  // Savoir dans quel état est la session utilisateur côté client:
  const { data: session, status } = useSession();

  // useEffect exécute du code après le rendu du composant:
  useEffect(() => {
    if (status === "authenticated") {
      const setOnline = async () => {
        await fetch("/api/user/set-online", { method: "POST" });
      };

      setOnline();

      const interval = setInterval(setOnline, 30000); // toutes les 30 sec

      // Cette fonction est exécutée juste avant que la page soit quittée :
      const handleBeforeUnload = () => {
        // A contrario du fetch, sendBeacon() est conçu pour envoyer une requête de manière plus fiable au moment où la page se ferme.
        navigator.sendBeacon("/api/user/set-offline");
      };

      // Enregistrer la fonction handleBeforeUnload sur l’événement navigateur beforeunload (quand la page est sur le point d’être quittée):
      window.addEventListener("beforeunload", handleBeforeUnload);

      // Dans un useEffect, la fonction retournée sert au cleanup:
      return () => {
        // Arrêter le timer créé par setInterval:
        clearInterval(interval);
        // Enlèver l’écouteur d’événement:
        window.removeEventListener("beforeunload", handleBeforeUnload);
      };
    }
  }, [status]); // status: Relance cet effet à chaque fois que status change.

  // Ce composant n’affiche rien à l’écran:
  return null;
}
