/**
 * Sperre mot passord- og kodegjetting. Teller mislykkede forsøk i et glidende
 * vindu, i minnet (én serverprosess; nullstilles ved omstart).
 *
 * - Passord telles per konto OG IP: en angriper et annet sted skal ikke kunne
 *   låse en lege ute ved å gjette feil på kontoen.
 * - I tillegg per IP på tvers av kontoer. Romslig, for en klinikk deler IP.
 * - Engangskoder telles per konto uansett IP. Dit kommer bare den som alt har
 *   riktig passord, og en sekssifret kode tåler ikke gjetting fra mange IP-er.
 */
export const VINDU_MS = 15 * 60 * 1000
export const MAKS_PASSORD_KONTO_IP = 10
export const MAKS_PASSORD_IP = 50
export const MAKS_KODE_KONTO = 10
export const SPERRET_TEKST = "For mange mislykkede forsøk. Vent et kvarter og prøv igjen."

export interface Grense {
  nokkel: string
  maks: number
}

// globalThis: server actions og ruter kan få hver sin kopi av modulen
const global = globalThis as unknown as { laForsok?: Map<string, number[]> }
const forsok: Map<string, number[]> = (global.laForsok ??= new Map<string, number[]>())

function ferske(nokkel: string, naa: number): number[] {
  return (forsok.get(nokkel) ?? []).filter((t) => naa - t < VINDU_MS)
}

/**
 * Tar plass til ett forsøk FØR passordet eller koden sjekkes, så mange samtidige
 * forespørsler ikke slipper forbi. Returnerer null når en grense er nådd, ellers
 * en funksjon som skal kalles når forsøket lyktes (forsøket teller da ikke).
 */
export function startForsok(grenser: Grense[], naa = Date.now()): (() => void) | null {
  if (forsok.size > 5000) {
    for (const nokkel of forsok.keys()) if (ferske(nokkel, naa).length === 0) forsok.delete(nokkel)
  }
  if (grenser.some((g) => ferske(g.nokkel, naa).length >= g.maks)) return null
  for (const g of grenser) forsok.set(g.nokkel, [...ferske(g.nokkel, naa), naa])

  return () => {
    for (const g of grenser) {
      const liste = forsok.get(g.nokkel) ?? []
      const i = liste.lastIndexOf(naa)
      if (i >= 0) forsok.set(g.nokkel, liste.toSpliced(i, 1))
    }
  }
}

/** `konto` er bruker-id når kontoen finnes, ellers adressen som ble skrevet inn. */
export function passordGrenser(konto: string, ip: string): Grense[] {
  return [
    { nokkel: `passord:${konto}:${ip}`, maks: MAKS_PASSORD_KONTO_IP },
    { nokkel: `passord-ip:${ip}`, maks: MAKS_PASSORD_IP },
  ]
}

export function kodeGrenser(brukerId: string): Grense[] {
  return [{ nokkel: `kode:${brukerId}`, maks: MAKS_KODE_KONTO }]
}

/** Caddy setter X-Forwarded-For selv og forkaster det klienten sender. */
export function klientIp(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "ukjent"
}
