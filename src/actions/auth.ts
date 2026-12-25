"use server"

import { headers } from "next/headers"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/db"
import { klientIp, passordGrenser, SPERRET_TEKST, startForsok } from "@/lib/innloggingssperre"

export async function sjekkInnlogging(
  email: string,
  passord: string
): Promise<{ ok: boolean; trenger2FA: boolean; feil?: string }> {
  const bruker = await prisma.user.findUnique({ where: { email } })

  const lyktes = startForsok(passordGrenser(bruker?.id ?? email.trim().toLowerCase(), klientIp(await headers())))
  if (!lyktes) return { ok: false, trenger2FA: false, feil: SPERRET_TEKST }

  if (!bruker?.passwordHash)
    return { ok: false, trenger2FA: false, feil: "Feil e-post eller passord" }

  const passordOk = await bcrypt.compare(passord, bruker.passwordHash)
  if (!passordOk)
    return { ok: false, trenger2FA: false, feil: "Feil e-post eller passord" }

  lyktes()
  return { ok: true, trenger2FA: bruker.twoFactorEnabled }
}
