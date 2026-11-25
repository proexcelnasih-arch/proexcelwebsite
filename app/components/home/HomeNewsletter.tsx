"use client"

import { useState } from "react"
import { Mail, Check, Sparkles, Loader2, ArrowRight } from "lucide-react"

import { subscribeToNewsletter } from "@/app/actions/newsletter"

export function HomeNewsletter({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string | null
  title?: string | null
  subtitle?: string | null
} = {}) {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !email.includes("@")) {
      setStatus("error")
      setMessage("Veuillez saisir une adresse email valide.")
      return
    }

    setStatus("loading")
    try {
      const res = await subscribeToNewsletter(email)
      if (res.success) {
        setStatus("success")
        setMessage(res.message)
        setEmail("")
      } else {
        setStatus("error")
        setMessage(res.message)
      }
    } catch {
      setStatus("error")
      setMessage("Une erreur est survenue. Veuillez réessayer.")
    }
  }

  return (
    <section
      className="py-10 lg:py-16 bg-[#F6F8FC] border-t border-[#E2E8F0]"
      aria-labelledby="newsletter-heading"
    >
      <div className="container-site">
        <div className="relative rounded-3xl bg-gradient-to-br from-[#071A3D] via-[#0B2A5B] to-[#071A3D] text-white p-8 sm:p-12 lg:p-14 overflow-hidden border border-[#0B2A5B] shadow-lg">
          {/* Ambient Glow */}
          <div
            className="absolute top-0 right-1/4 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-10 -left-10 w-60 h-60 bg-[#123B7A]/30 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-xs text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest mb-3.5">
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>{eyebrow || "Offres & Nouveautés"}</span>
            </div>

            <h2
              id="newsletter-heading"
              className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-white leading-tight mb-2.5"
            >
              {title || "Restez informé de nos sélections"}
            </h2>

            <p className="text-white/85 text-xs sm:text-sm md:text-base leading-relaxed mb-7 max-w-lg mx-auto">
              {subtitle || "Recevez nos promotions et nos conseils."}
            </p>

            {/* Newsletter Form */}
            {status === "success" ? (
              <div className="p-4 bg-emerald-500/20 border border-emerald-400/30 rounded-2xl text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 max-w-md mx-auto">
                <Check className="w-4 h-4 text-emerald-300" strokeWidth={2.5} />
                <span>{message}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="max-w-md mx-auto">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Mail
                      className="w-4.5 h-4.5 text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.75}
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (status === "error") setStatus("idle")
                      }}
                      placeholder="Votre adresse email…"
                      aria-label="Adresse email pour la newsletter"
                      required
                      className="w-full h-12 pl-10 pr-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 text-xs sm:text-sm outline-none focus:border-[#DC2626] focus:bg-white/15 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="h-12 px-6 rounded-xl bg-[#DC2626] hover:bg-[#b91c1c] text-white font-extrabold text-xs uppercase tracking-wider shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 transition-all flex items-center justify-center gap-1.5 shrink-0"
                  >
                    {status === "loading" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <span>S&apos;inscrire</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {status === "error" && (
                  <p className="text-xs text-red-300 mt-2 font-medium">
                    {message}
                  </p>
                )}

                <p className="text-[10px] sm:text-[11px] text-white/60 mt-3">
                  🔒 Pas de spam. Vous pouvez vous désinscrire à tout moment.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
