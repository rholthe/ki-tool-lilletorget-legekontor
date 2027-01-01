/**
 * Måler svartid og lagrer svarene fra flere Claude-oppsett side om side.
 *
 *   node scripts/modell-maaling.mjs                  viser plan og kostnadsanslag, kaller ingenting
 *   node scripts/modell-maaling.mjs --kjor           kjører (betalte kall til Bedrock)
 *     --runder 5          antall runder per kasus og variant (standard 3)
 *     --kasus kort,skjema bare disse kasusene
 *     --fil sti.txt       legg til et eget FIKTIVT transkript som kasus «fil»
 *
 * Skriptet bruker appens egen kode (ai-foresporsler, bedrock-nettleser, skjema/ai),
 * så forespørslene er de samme som legen sender. Det som skiller seg fra appen:
 * systempromptene er filstandardene (ikke admin-overrides fra databasen), nøklene er
 * BEDROCK_* fra .env uten STS, og kallet går fra Node, ikke fra nettleseren.
 *
 * BARE FIKTIVE DATA. Svarene lagres ukryptert i maalinger/ (gitignored).
 * Krever Node 22.15 eller nyere (registerHooks).
 */
import { AsyncLocalStorage } from "node:async_hooks"
import { registerHooks } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseArgs } from "node:util"
import path from "node:path"
import fs from "node:fs"
import dotenv from "dotenv"
import ts from "typescript"
import { KASUS } from "./modell-maaling-kasus.mjs"

const rot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
dotenv.config({ path: path.join(rot, ".env"), quiet: true })

// Lar Node laste appens TypeScript: «@/»-aliaset, importer uten filendelse, og oversetting i minnet
registerHooks({
  resolve(spesifikator, kontekst, neste) {
    let sti = null
    if (spesifikator.startsWith("@/")) sti = path.join(rot, "src", spesifikator.slice(2))
    else if (spesifikator.startsWith(".") && kontekst.parentURL?.startsWith(pathToFileURL(path.join(rot, "src")).href))
      sti = path.resolve(path.dirname(fileURLToPath(kontekst.parentURL)), spesifikator)
    if (sti) {
      const fil = [sti, `${sti}.ts`, path.join(sti, "index.ts")].find((f) => fs.statSync(f, { throwIfNoEntry: false })?.isFile())
      if (fil) return neste(pathToFileURL(fil).href, kontekst)
    }
    return neste(spesifikator, kontekst)
  },
  load(url, kontekst, neste) {
    if (!url.startsWith("file:") || !new URL(url).pathname.endsWith(".ts")) return neste(url, kontekst)
    const { outputText } = ts.transpileModule(fs.readFileSync(fileURLToPath(url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    })
    return { format: "module", source: outputText, shortCircuit: true }
  },
})

const { values: valg } = parseArgs({
  options: {
    kjor: { type: "boolean", default: false },
    runder: { type: "string", default: "3" },
    kasus: { type: "string" },
    fil: { type: "string" },
  },
})
const runder = Number(valg.runder)
if (!Number.isInteger(runder) || runder < 1 || runder > 20) throw new Error("--runder må være 1–20")

const S46 = "eu.anthropic.claude-sonnet-4-6"
const S55 = "eu.anthropic.claude-sonnet-5-5"
/** `innstillinger: undefined` = det appen selv velger i modell-oppsett.ts. USD per million tokens. */
const VARIANTER = [
  { id: "4.6", modell: S46, pris: { inn: 3.3, ut: 16.5 } },
  { id: "5.5 uten tenking", modell: S55, pris: { inn: 2.2, ut: 11 }, slag: "tekst" },
  {
    id: "5.5 lav tenking",
    modell: S55,
    pris: { inn: 2.2, ut: 11 },
    innstillinger: { thinking: { type: "adaptive" }, output_config: { effort: "low" } },
  },
]

const { byggNotatForesporsel } = await import(pathToFileURL(path.join(rot, "src/lib/ai-foresporsler.ts")).href)
const { byggSkjemaForesporsel, tolkSkjemaSvar } = await import(pathToFileURL(path.join(rot, "src/lib/skjema/ai.ts")).href)

let kasus = KASUS
if (valg.fil)
  kasus = [...kasus, { id: "fil", slag: "tekst", type: "KONSULTASJON", form: "fysisk", transkript: fs.readFileSync(valg.fil, "utf8") }]
if (valg.kasus) {
  const onsket = valg.kasus.split(",").map((s) => s.trim())
  const ukjent = onsket.filter((id) => !kasus.some((k) => k.id === id))
  if (ukjent.length) throw new Error(`Ukjent kasus: ${ukjent.join(", ")}. Finnes: ${kasus.map((k) => k.id).join(", ")}`)
  kasus = kasus.filter((k) => onsket.includes(k.id))
}

const overrides = new Map()
const bygg = (k) =>
  k.slag === "skjema"
    ? byggSkjemaForesporsel({ skjema: k.skjema, kontekst: k.kontekst }, overrides)
    : byggNotatForesporsel(
        { type: k.type, konsultasjonsform: k.form, transkript: k.transkript, kontekst: k.kontekst ?? "", tilleggsinfo: "", malInnhold: null },
        overrides,
      )

const jobber = []
for (let runde = 1; runde <= runder; runde++)
  for (const k of kasus) {
    const aktuelle = VARIANTER.filter((v) => !v.slag || v.slag === k.slag)
    // Roterer rekkefølgen så ingen variant alltid får den kalde forbindelsen
    aktuelle.forEach((_, i) => jobber.push({ runde, k, v: aktuelle[(i + runde - 1) % aktuelle.length] }))
  }

const anslag = jobber.reduce((sum, { k, v }) => {
  const f = bygg(k)
  const innTokens = (f.system.length + JSON.stringify(f.messages).length + JSON.stringify(f.verktoy ?? "").length) / 2.5
  return sum + (innTokens * v.pris.inn + 2000 * v.pris.ut) / 1e6
}, 0)
console.log(`Kasus:     ${kasus.map((k) => k.id).join(", ")}`)
console.log(`Varianter: ${VARIANTER.map((v) => v.id).join(" | ")}`)
console.log(`Kall:      ${jobber.length} (${runder} runder), grovt anslag USD ${anslag.toFixed(2)} (2000 tokens ut per kall)`)

if (!valg.kjor) {
  console.log("\nIngenting er sendt. Legg til --kjor for å kjøre (betalte kall).")
  process.exit(0)
}
const { BEDROCK_API_KEY, BEDROCK_SECRET_KEY, AWS_REGION = "eu-central-1" } = process.env
if (!BEDROCK_API_KEY || !BEDROCK_SECRET_KEY) throw new Error("BEDROCK_API_KEY/BEDROCK_SECRET_KEY mangler i .env")

// Appens kode henter oppsett og rapporterer forbruk mot egen server. Her svarer vi selv,
// så målingen havner ikke i bruksstatistikken.
// Kasusene går parallelt, så forbruket knyttes til kallet det hører til.
const gjeldendeKall = new AsyncLocalStorage()
const ekteFetch = globalThis.fetch
const klienter = new Map()
async function klient(modell) {
  if (!klienter.has(modell)) {
    // Egen modulinstans per modell, fordi bedrock-nettleser.ts bufrer oppsettet
    const url = `${pathToFileURL(path.join(rot, "src/lib/bedrock-nettleser.ts")).href}?modell=${modell}`
    const m = await import(url)
    aktivModell = modell
    await m.hentAiOppsett()
    klienter.set(modell, m)
  }
  return klienter.get(modell)
}
let aktivModell = null
globalThis.fetch = async (url, init) => {
  if (url === "/api/ai/oppsett")
    return Response.json({
      modell: aktivModell,
      region: AWS_REGION,
      overrides: {},
      legitimasjon: { accessKeyId: BEDROCK_API_KEY, secretAccessKey: BEDROCK_SECRET_KEY, utloper: Date.now() + 864e5 },
    })
  if (url === "/api/bruk") {
    const b = JSON.parse(init.body)
    const r = gjeldendeKall.getStore()
    // Et skjema kan ta to forsøk; begge koster
    if (r) {
      r.innTokens += b.inputTokens
      r.utTokens += b.outputTokens
      r.kall++
    }
    return new Response(null, { status: 204 })
  }
  return ekteFetch(url, init)
}

// Klientene lages én om gangen (oppsettet bufres per modell). Ett lite kall per modell
// stopper målingen med en gang hvis kontoen mangler tilgang, og varmer opp forbindelsen.
for (const modell of new Set(jobber.map((j) => j.v.modell))) {
  const m = await klient(modell)
  try {
    await m.strommFraClaude({ system: "Svar bare OK.", messages: [{ role: "user", content: "OK?" }], maxTokens: 1000 }, "notat", () => {})
  } catch (e) {
    console.error(`\nStoppet før målingen: ${modell} svarer ikke.\n${e.message}`)
    process.exit(1)
  }
}

const resultater = []
let antallFerdig = 0
async function kjorJobb({ runde, k, v }) {
  const m = await klient(v.modell)
  const f = { ...bygg(k), ...(v.innstillinger ? { innstillinger: v.innstillinger } : {}) }
  const r = { runde, kasus: k.id, variant: v.id, forsteOrdMs: null, totalMs: null, innTokens: 0, utTokens: 0, kall: 0, usd: 0, feil: null, svar: "" }
  await gjeldendeKall.run(r, async () => {
    const start = performance.now()
    try {
      if (k.slag === "skjema") {
        r.svar = JSON.stringify(tolkSkjemaSvar(k.skjema, await m.hentStrukturertSvar(f, "skjema")), null, 2)
      } else {
        r.svar = await m.strommFraClaude(f, "notat", () => { r.forsteOrdMs ??= Math.round(performance.now() - start) })
      }
    } catch (e) {
      r.feil = e.message
    }
    r.totalMs = Math.round(performance.now() - start)
  })
  r.usd = (r.innTokens * v.pris.inn + r.utTokens * v.pris.ut) / 1e6
  resultater.push(r)
  console.log(`[${++antallFerdig}/${jobber.length}] ${k.id} · ${v.id}: ${r.feil ? `FEIL ${r.feil}` : `første ord ${r.forsteOrdMs ?? "–"} ms, totalt ${r.totalMs} ms`}`)
}
// Variantene av samme kasus går etter hverandre, så de sammenlignes under like forhold
await Promise.all(kasus.map(async (k) => { for (const j of jobber.filter((x) => x.k === k)) await kjorJobb(j) }))

const median = (tall) => {
  const t = tall.filter((x) => x !== null).sort((a, b) => a - b)
  if (!t.length) return null
  return t.length % 2 ? t[(t.length - 1) / 2] : Math.round((t[t.length / 2 - 1] + t[t.length / 2]) / 2)
}
const sek = (ms) => (ms === null ? "–" : (ms / 1000).toFixed(1).replace(".", ","))
const linjer = [
  "| Kasus | Variant | Første ord, median s | Første ord, lengste s | Totalt, median s | Tokens inn | Tokens ut | USD per kall | Feil |",
  "|---|---|---|---|---|---|---|---|---|",
]
for (const k of kasus)
  for (const v of VARIANTER) {
    const alle = resultater.filter((r) => r.kasus === k.id && r.variant === v.id)
    if (!alle.length) continue
    const ok = alle.filter((r) => !r.feil)
    const forste = ok.map((r) => r.forsteOrdMs).filter((x) => x !== null)
    linjer.push(
      `| ${k.id} | ${v.id} | ${sek(median(forste))} | ${sek(forste.length ? Math.max(...forste) : null)} | ${sek(median(ok.map((r) => r.totalMs)))} | ` +
        `${median(ok.map((r) => r.innTokens)) ?? "–"} | ${median(ok.map((r) => r.utTokens)) ?? "–"} | ${ok.length ? (ok.reduce((s, r) => s + r.usd, 0) / ok.length).toFixed(4) : "–"} | ${alle.length - ok.length}/${alle.length} |`,
    )
  }

const mappe = path.join(rot, "maalinger", new Date().toISOString().replace(/[:.]/g, "-"))
fs.mkdirSync(mappe, { recursive: true })
fs.writeFileSync(path.join(mappe, "resultater.json"), JSON.stringify(resultater, null, 2))
fs.writeFileSync(path.join(mappe, "sammendrag.md"), `${linjer.join("\n")}\n`)
for (const k of kasus) {
  const deler = [`# ${k.id}`, `## Grunnlag\n\n${k.transkript ?? k.kontekst}`]
  for (const r of resultater.filter((x) => x.kasus === k.id).sort((a, b) => a.runde - b.runde || a.variant.localeCompare(b.variant)))
    deler.push(`## Runde ${r.runde}: ${r.variant}\n\n${r.feil ? `FEIL: ${r.feil}` : r.svar}`)
  fs.writeFileSync(path.join(mappe, `svar-${k.id}.md`), `${deler.join("\n\n")}\n`)
}
console.log(`\n${linjer.join("\n")}\n\nFaktisk kostnad: USD ${resultater.reduce((s, r) => s + r.usd, 0).toFixed(3)}\nLagret i ${mappe}`)
if (resultater.some((r) => r.feil)) process.exitCode = 1
