import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { AnthropicBedrock } from "@anthropic-ai/bedrock-sdk"
import {
  isAdmin,
  hentSystemSetting,
  standardModell,
  standardRegion,
} from "@/lib/admin"
import { modellInnstillinger } from "@/lib/modell-oppsett"

export async function POST() {
  const session = await auth()
  if (!session?.user?.email || !isAdmin(session.user.email)) {
    return NextResponse.json({ feil: "Uautorisert" }, { status: 403 })
  }

  if (!process.env.BEDROCK_API_KEY || !process.env.BEDROCK_SECRET_KEY) {
    return NextResponse.json(
      { feil: "Bedrock-nøkler mangler i .env" },
      { status: 500 }
    )
  }

  const model = await hentSystemSetting("bedrock_model", standardModell())
  const region = await hentSystemSetting("bedrock_region", standardRegion())

  try {
    const client = new AnthropicBedrock({
      awsAccessKey: process.env.BEDROCK_API_KEY,
      awsSecretKey: process.env.BEDROCK_SECRET_KEY,
      awsRegion: region,
    })

    const response = await client.messages.create({
      model,
      max_tokens: 2048, // tenking teller med på Claude 5
      messages: [{ role: "user", content: "Si bare 'OK' på norsk." }],
      // Samme oppsett som notatene bruker. SDK-typene kjenner ikke `between_tools`
      ...(modellInnstillinger(model, false) as object),
    })

    const tekst = response.content.map((b) => (b.type === "text" ? b.text : "")).join("")

    return NextResponse.json({ ok: true, model, region, svar: tekst })
  } catch (e) {
    const melding = e instanceof Error ? e.message : "Ukjent feil"
    return NextResponse.json({ ok: false, feil: melding, model, region }, { status: 500 })
  }
}
