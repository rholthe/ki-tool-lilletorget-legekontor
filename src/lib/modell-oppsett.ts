/**
 * Hva en forespørsel må inneholde for den enkelte Claude-modellen.
 *
 * Claude 5-modellene tenker før de svarer hvis vi ikke sier noe annet, og de
 * avviser tvunget verktøybruk (`tool_choice: tool`) med 400. Claude 4-modellene
 * får nøyaktig samme forespørsel som før, så admin kan bytte tilbake uten deploy.
 */
export interface ModellInnstillinger {
  /** `between_tools` = tenking av. Godtas bare av Sonnet 5.5. */
  thinking?: { type: "between_tools" | "adaptive" }
  output_config?: { effort: "low" | "medium" | "high" }
}

/** Hovedversjon og underversjon, f.eks. [5, 5] for `eu.anthropic.claude-sonnet-5-5`. */
function versjon(modell: string): [number, number] | null {
  // Underversjonen er 1–2 sifre; en dato (-20250929) skal ikke leses som versjon
  const m = /claude-[a-z]+-(\d{1,2})(?:-(\d{1,2}))?(?!\d)/.exec(modell)
  return m ? [Number(m[1]), Number(m[2] ?? 0)] : null
}

export function godtarTvungetVerktoy(modell: string): boolean {
  const v = versjon(modell)
  return !v || v[0] < 5
}

/**
 * Strømmet tekst (notat, chat): legen venter på første ord, så tenking er av der
 * modellen tillater det. Strukturert svar (skjema) strømmes ikke, og der er riktige
 * felt viktigere enn et par sekunder: lav tenking.
 */
export function modellInnstillinger(modell: string, strukturert: boolean): ModellInnstillinger {
  const v = versjon(modell)
  if (!v || v[0] < 5) return {}
  if (!strukturert && /claude-sonnet-5-5(?!\d)/.test(modell)) {
    return { thinking: { type: "between_tools" }, output_config: { effort: "high" } }
  }
  return { thinking: { type: "adaptive" }, output_config: { effort: "low" } }
}
