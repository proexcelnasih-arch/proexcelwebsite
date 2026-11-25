import { Suspense } from "react"
import type { Metadata } from "next"
import { AuthClient } from "../AuthClient"

export const metadata: Metadata = {
  title: "Mot de passe oublié",
  description:
    "Réinitialisez votre mot de passe en toute sécurité sur ProExcel.",
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="w-full max-w-md h-[460px] animate-pulse bg-white/40 rounded-3xl" />}>
      <AuthClient defaultMode="forgot-password" />
    </Suspense>
  )
}
