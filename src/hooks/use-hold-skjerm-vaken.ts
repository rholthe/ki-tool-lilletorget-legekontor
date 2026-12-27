"use client"

import { useEffect } from "react"

/**
 * Hindrer at skjermen slukker (og maskinen dermed går i hvilemodus) mens `aktiv`
 * er sann. Nettleseren slipper låsen når fanen skjules, så den hentes på nytt når
 * fanen blir synlig. Mangler støtte eller avvises den (f.eks. strømsparing),
 * fortsetter opptaket som før.
 */
export function useHoldSkjermVaken(aktiv: boolean) {
  useEffect(() => {
    if (!aktiv || !("wakeLock" in navigator)) return

    let avsluttet = false
    let henter = false
    let las: WakeLockSentinel | null = null

    async function hent() {
      if (avsluttet || henter || document.visibilityState !== "visible") return
      if (las && !las.released) return
      henter = true
      try {
        const ny = await navigator.wakeLock.request("screen")
        // Opptaket kan ha stoppet mens vi ventet
        if (avsluttet) ny.release().catch(() => {})
        else las = ny
      } catch {
        /* avvist av nettleser/OS — prøves igjen neste gang fanen blir synlig */
      } finally {
        henter = false
      }
    }

    hent()
    document.addEventListener("visibilitychange", hent)
    return () => {
      avsluttet = true
      document.removeEventListener("visibilitychange", hent)
      las?.release().catch(() => {})
    }
  }, [aktiv])
}
