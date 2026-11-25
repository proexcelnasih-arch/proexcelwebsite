"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Check,
  ShieldCheck,
  Mail,
  Lock,
  User,
  KeyRound,
  Inbox,
  AlertCircle,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import { getSafeRedirectUrl } from "@/lib/auth/safe-redirect"
import { PeLogo } from "@/components/layout/Navbar"

type AuthMode = "login" | "register" | "forgot-password" | "reset-password"

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Timeout helper to prevent infinite network hanging
function withTimeout<T>(promise: Promise<T>, timeoutMs = 8000, errorMsg = "Délai d'attente dépassé"): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(errorMsg)), timeoutMs)
    ),
  ])
}

interface CleanAuthFieldProps {
  id: string
  label: string
  type?: string
  value: string
  onChange: (v: string) => void
  error?: string
  placeholder?: string
  required?: boolean
  autoComplete?: string
  disabled?: boolean
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  rightElement?: React.ReactNode
}

function CleanAuthField({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  required,
  autoComplete,
  disabled = false,
  icon: Icon,
  rightElement,
}: CleanAuthFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium text-[#0F172A]"
      >
        {label}
        {required && <span className="ml-1 text-[#DC2626]" aria-hidden="true">*</span>}
      </label>

      <div className="relative group">
        {/* Left Icon */}
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#0B2A5B] transition-colors duration-150 pointer-events-none">
          <Icon className="w-4.5 h-4.5" strokeWidth={1.75} />
        </div>

        {/* Clean Input */}
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "w-full h-11 pl-11 pr-4 rounded-xl border text-sm text-[#0F172A] placeholder:text-[#94A3B8] bg-white outline-none transition-all duration-150",
            "border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            error
              ? "border-red-500 bg-red-50/30"
              : "",
            rightElement && "pr-11"
          )}
        />

        {/* Right Element (show/hide password) */}
        {rightElement && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>

      {/* Validation error message */}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.15 }}
            className="text-xs text-[#DC2626] font-medium flex items-center gap-1 mt-0.5"
          >
            <span>•</span>
            <span>{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}


export function AuthClient({ defaultMode = "login" }: { defaultMode?: AuthMode }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = getSafeRedirectUrl(searchParams.get("redirect"))

  const [mode, setMode] = useState<AuthMode>(defaultMode)
  const [loading, setLoading] = useState(false)
  const [globalError, setGlobalError] = useState("")
  const [successMsg, setSuccessMsg] = useState("")
  const [registeredEmailPending, setRegisteredEmailPending] = useState<string | null>(null)

  // Login Form
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [showLoginPwd, setShowLoginPwd] = useState(false)
  const [loginErrors, setLoginErrors] = useState<Partial<Record<"email" | "password", string>>>({})

  // Signup Form
  const [signupName, setSignupName] = useState("")
  const [signupEmail, setSignupEmail] = useState("")
  const [signupPassword, setSignupPassword] = useState("")
  const [showSignupPwd, setShowSignupPwd] = useState(false)
  const [signupErrors, setSignupErrors] = useState<Partial<Record<"name" | "email" | "password", string>>>({})

  // Forgot Password Form
  const [forgotEmail, setForgotEmail] = useState("")
  const [forgotError, setForgotError] = useState("")
  const [forgotSubmitted, setForgotSubmitted] = useState(false)

  // Reset Password Form
  const [resetPassword, setResetPassword] = useState("")
  const [resetConfirmPassword, setResetConfirmPassword] = useState("")
  const [showResetPwd, setShowResetPwd] = useState(false)
  const [resetError, setResetError] = useState("")

  useEffect(() => {
    if (searchParams.get("confirmed") === "true") {
      setSuccessMsg("Votre adresse email a été confirmée avec succès ! Vous pouvez maintenant vous connecter.")
    } else if (searchParams.get("reset") === "true") {
      setSuccessMsg("Votre mot de passe a été réinitialisé avec succès ! Vous pouvez vous connecter avec votre nouveau mot de passe.")
    } else if (searchParams.get("error") === "auth_callback_failed") {
      setGlobalError("Le lien d'authentification a expiré ou est invalide. Veuillez réessayer.")
    }
  }, [searchParams])

  // ── Robust Login Handler with Try/Catch, Timeout & Error Handling ──
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return // prevent duplicate submission

    setGlobalError("")
    setSuccessMsg("")

    // Form validation
    const errs: typeof loginErrors = {}
    const emailTrimmed = loginEmail.trim()
    if (!emailTrimmed) errs.email = "Adresse email requise"
    else if (!isValidEmail(emailTrimmed)) errs.email = "Format d'email invalide"
    if (!loginPassword) errs.password = "Mot de passe requis"

    if (Object.keys(errs).length > 0) {
      setLoginErrors(errs)
      return
    }
    setLoginErrors({})

    setLoading(true)

    try {
      // Check login rate limit (5 attempts / 15 min per IP+email)
      const { verifyLoginRateLimit } = await import("@/actions/auth-login")
      const rateCheck = await verifyLoginRateLimit(emailTrimmed)
      if (!rateCheck.allowed) {
        setGlobalError(rateCheck.error || "Trop de tentatives. Veuillez patienter 15 minutes.")
        setLoading(false)
        return
      }

      // Supabase Auth with Timeout Protection
      const supabase = createClient()
      const authPromise = supabase.auth.signInWithPassword({
        email: emailTrimmed,
        password: loginPassword,
      })

      const { data, error } = await withTimeout(
        authPromise,
        8000,
        "Le serveur d'authentification ne répond pas à temps. Veuillez réessayer."
      )

      if (error) {
        const msg = error.message.toLowerCase()
        if (msg.includes("invalid login credentials") || msg.includes("invalid claim")) {
          setGlobalError("Email ou mot de passe incorrect. Veuillez vérifier vos identifiants.")
        } else if (msg.includes("email not confirmed")) {
          setGlobalError("Votre adresse email n'a pas encore été confirmée. Veuillez vérifier votre boîte de réception.")
        } else if (msg.includes("rate limit") || msg.includes("too many requests")) {
          setGlobalError("Trop de tentatives de connexion. Veuillez patienter quelques instants avant de réessayer.")
        } else {
          setGlobalError(error.message || "Erreur de connexion.")
        }
        return
      }

      if (data?.user) {
        if (redirectTo === "/account") {
          try {
            const { data: profile } = await supabase
              .from("profiles")
              .select("role")
              .eq("id", data.user.id)
              .maybeSingle()

            if (profile?.role === "admin") {
              router.push("/admin")
              router.refresh()
              return
            }
          } catch {
            // fallback to default redirect
          }
        }
        router.push(redirectTo)
        router.refresh()
      }
    } catch (err: any) {
      console.error("[Login] Authentication error:", err)
      if (err?.message?.includes("d'attente") || err?.message?.includes("répond pas")) {
        setGlobalError("Le serveur met trop de temps à répondre. Veuillez vérifier votre connexion Internet et réessayer.")
      } else {
        setGlobalError(err?.message || "Une erreur inattendue est survenue lors de la connexion. Veuillez réessayer.")
      }
    } finally {
      setLoading(false)
    }
  }

  // ── Register Handler ───────────────────────────────────────
  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return

    setGlobalError("")
    setSuccessMsg("")
    const errs: typeof signupErrors = {}
    if (!signupName.trim() || signupName.trim().length < 2) {
      errs.name = "Nom complet requis (min. 2 caractères)"
    }
    if (!signupEmail.trim()) errs.email = "Adresse email requise"
    else if (!isValidEmail(signupEmail)) errs.email = "Format d'email invalide"
    if (!signupPassword || signupPassword.length < 8) {
      errs.password = "Mot de passe requis (min. 8 caractères)"
    }
    if (Object.keys(errs).length > 0) {
      setSignupErrors(errs)
      return
    }
    setSignupErrors({})

    setLoading(true)
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: signupName.trim(),
          email: signupEmail.trim(),
          password: signupPassword,
        }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        setGlobalError(result.error || "Une erreur est survenue lors de l'inscription.")
        return
      }

      // Automatically sign in the newly registered user
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: signupEmail.trim(),
        password: signupPassword,
      })

      if (signInError) {
        setMode("login")
        setSuccessMsg("Votre compte a été créé avec succès ! Vous pouvez maintenant vous connecter.")
      } else {
        router.push(redirectTo)
        router.refresh()
      }
    } catch (err: any) {
      setGlobalError(err?.message || "Une erreur inattendue est survenue. Veuillez réessayer.")
    } finally {
      setLoading(false)
    }
  }

  // ── Forgot Password Handler ────────────────────────────────
  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return

    setGlobalError("")
    setForgotError("")

    if (!forgotEmail.trim()) {
      setForgotError("Adresse email requise")
      return
    }
    if (!isValidEmail(forgotEmail)) {
      setForgotError("Format d'email invalide")
      return
    }

    setLoading(true)
    try {
      const supabase = createClient()
      const redirectUrl = typeof window !== "undefined" ? `${window.location.origin}/auth/callback?next=/reset-password` : undefined

      await withTimeout(
        supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
          redirectTo: redirectUrl,
        }),
        8000
      )

      setForgotSubmitted(true)
    } catch {
      setForgotSubmitted(true)
    } finally {
      setLoading(false)
    }
  }

  // ── Reset Password Handler ─────────────────────────────────
  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return

    setResetError("")
    setGlobalError("")

    if (!resetPassword || resetPassword.length < 8) {
      setResetError("Le mot de passe doit contenir au moins 8 caractères.")
      return
    }
    if (resetPassword !== resetConfirmPassword) {
      setResetError("Les mots de passe ne correspondent pas.")
      return
    }

    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await withTimeout(
        supabase.auth.updateUser({
          password: resetPassword,
        }),
        8000
      )

      if (error) {
        setGlobalError(error.message)
        return
      }

      router.push("/login?reset=true")
    } catch (err: any) {
      setGlobalError(err?.message || "Une erreur est survenue lors de la réinitialisation du mot de passe.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="w-full max-w-4xl mx-auto px-4"
    >
      {/* Split Layout Card */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[560px]">
        
        {/* Left Branding Panel (Desktop Only, ~42% width) */}
        <div className="hidden md:flex md:col-span-5 bg-[#0B2A5B] p-8 lg:p-10 text-white flex-col justify-between relative overflow-hidden">
          {/* Subtle decorative background shapes */}
          <div className="absolute -bottom-12 -right-12 w-52 h-52 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute top-1/4 -left-12 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />

          {/* Top Brand Header */}
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center group">
              <PeLogo forceWhite className="h-10" />
            </Link>

            <div className="mt-8">
              <h2 className="text-2xl font-bold text-white tracking-tight leading-snug">
                Bienvenue sur ProExcel
              </h2>
              <p className="text-xs text-white/75 mt-2 leading-relaxed">
                Votre partenaire pour les fournitures scolaires, livres et articles de papeterie partout au Maroc.
              </p>
            </div>
          </div>

          {/* Value Propositions / Benefits */}
          <div className="space-y-4 my-8 relative z-10">
            {[
              "Suivi de vos commandes en temps réel",
              "Vos produits favoris et listes enregistrées",
              "Paiement à la livraison partout au Maroc",
            ].map((benefit) => (
              <div key={benefit} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </div>
                <span className="text-xs text-white/90 font-medium">{benefit}</span>
              </div>
            ))}
          </div>

          {/* Bottom Trust Note */}
          <div className="pt-4 border-t border-white/10 text-xs text-white/60 relative z-10">
            Besoin d&apos;assistance ? Contactez notre support WhatsApp dédié.
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="col-span-1 md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
          {/* Top Navigation */}
          <div className="flex items-center justify-between mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0B2A5B] transition-colors"
              aria-label="Retour au site"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Retour au site</span>
            </Link>

            {/* Mobile Brand Logo */}
            <div className="md:hidden">
              <PeLogo className="h-8" />
            </div>
          </div>

          {/* Form Title & Subtitle */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-[26px] font-semibold text-[#0B2A5B] tracking-tight">
              {mode === "login" && "Connexion"}
              {mode === "register" && "Créer un compte"}
              {mode === "forgot-password" && "Mot de passe oublié"}
              {mode === "reset-password" && "Nouveau mot de passe"}
            </h1>

            {mode === "login" && (
              <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
                Pas encore de compte ?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register")
                    setGlobalError("")
                    setSuccessMsg("")
                  }}
                  className="font-semibold text-[#0B2A5B] hover:text-[#DC2626] hover:underline cursor-pointer transition-colors"
                >
                  S&apos;inscrire
                </button>
              </p>
            )}

            {mode === "register" && (
              <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
                Déjà un compte ?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login")
                    setGlobalError("")
                    setSuccessMsg("")
                  }}
                  className="font-semibold text-[#0B2A5B] hover:text-[#DC2626] hover:underline cursor-pointer transition-colors"
                >
                  Se connecter
                </button>
              </p>
            )}

            {mode === "forgot-password" && (
              <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
                Entrez votre adresse email pour recevoir un lien de réinitialisation.
              </p>
            )}

            {mode === "reset-password" && (
              <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
                Saisissez votre nouveau mot de passe ci-dessous.
              </p>
            )}
          </div>

          {/* Global Success Notification */}
          <AnimatePresence>
            {successMsg && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-5 p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 font-medium flex items-start gap-2.5"
              >
                <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" strokeWidth={2.5} />
                <span>{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Global Error Notification */}
          <AnimatePresence>
            {globalError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="alert"
                className="mb-5 p-3.5 bg-red-50 border border-red-300 rounded-xl text-xs text-red-900 font-medium flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{globalError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── View: Email Confirmation Required State ── */}
          {registeredEmailPending ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-4 space-y-4"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EEF3FB] border border-[#0B2A5B]/20 flex items-center justify-center text-[#0B2A5B]">
                <Inbox className="w-7 h-7" strokeWidth={1.75} />
              </div>

              <div>
                <h3 className="text-base font-bold text-[#0F172A] mb-1.5">
                  Vérifiez votre boîte mail
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Un email de confirmation sécurisé a été envoyé à :
                </p>
                <p className="text-xs font-mono font-bold text-[#0B2A5B] mt-1 bg-[#F6F8FC] py-1.5 px-3 rounded-lg border border-[#E2E8F0] inline-block max-w-full truncate">
                  {registeredEmailPending}
                </p>
              </div>

              <p className="text-xs text-[#475569] leading-normal">
                Cliquez sur le lien reçu par email pour valider votre compte et activer votre espace client.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setRegisteredEmailPending(null)
                    setMode("login")
                    setSuccessMsg("Une fois confirmé dans vos emails, vous pouvez vous connecter ici.")
                  }}
                  className="w-full h-11 rounded-xl bg-[#F6F8FC] hover:bg-[#EEF3FB] border border-[#E2E8F0] text-[#0B2A5B] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Retour à la page de connexion
                </button>
              </div>
            </motion.div>
          ) : (
            /* ── View: Form Switcher ── */
            <AnimatePresence mode="wait">
              {mode === "login" && (
                /* Login Form */
                <motion.form
                  key="clean-login-form"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleLogin}
                  noValidate
                  className="flex flex-col gap-4"
                >
                  <CleanAuthField
                    id="login-email"
                    label="Adresse email"
                    type="email"
                    value={loginEmail}
                    onChange={setLoginEmail}
                    error={loginErrors.email}
                    disabled={loading}
                    placeholder="nom@exemple.com"
                    required
                    autoComplete="email"
                    icon={Mail}
                  />

                  <div>
                    <CleanAuthField
                      id="login-password"
                      label="Mot de passe"
                      type={showLoginPwd ? "text" : "password"}
                      value={loginPassword}
                      onChange={setLoginPassword}
                      error={loginErrors.password}
                      disabled={loading}
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                      icon={Lock}
                      rightElement={
                        <button
                          type="button"
                          onClick={() => setShowLoginPwd((p) => !p)}
                          aria-label={showLoginPwd ? "Masquer" : "Afficher"}
                          disabled={loading}
                          className="text-[#94A3B8] hover:text-[#0B2A5B] transition-colors p-1 cursor-pointer"
                        >
                          {showLoginPwd ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                        </button>
                      }
                    />

                    <div className="flex items-center justify-between mt-3 px-0.5">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          defaultChecked
                          disabled={loading}
                          className="w-4 h-4 rounded border-[#CBD5E1] text-[#0B2A5B] focus:ring-[#0B2A5B] cursor-pointer accent-[#0B2A5B]"
                        />
                        <span className="text-xs text-[#475569]">
                          Se souvenir de moi
                        </span>
                      </label>

                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          setMode("forgot-password")
                          setGlobalError("")
                          setSuccessMsg("")
                        }}
                        className="text-xs font-semibold text-[#0B2A5B] hover:text-[#DC2626] hover:underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        Mot de passe oublié ?
                      </button>
                    </div>
                  </div>

                  {/* Primary Solid Red-600 Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-[#DC2626] hover:bg-red-700 active:scale-[0.98] text-white text-sm font-bold tracking-wide shadow-xs disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4.5 h-4.5 animate-spin" />
                        <span>Connexion en cours...</span>
                      </>
                    ) : (
                      <span>Se connecter</span>
                    )}
                  </button>
                </motion.form>
              )}

              {mode === "register" && (
                /* Signup Form */
                <motion.form
                  key="clean-register-form"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSignup}
                  noValidate
                  className="flex flex-col gap-4"
                >
                  <CleanAuthField
                    id="signup-name"
                    label="Nom complet"
                    value={signupName}
                    onChange={setSignupName}
                    error={signupErrors.name}
                    disabled={loading}
                    placeholder="Yassine Benali"
                    required
                    autoComplete="name"
                    icon={User}
                  />

                  <CleanAuthField
                    id="signup-email"
                    label="Adresse email"
                    type="email"
                    value={signupEmail}
                    onChange={setSignupEmail}
                    error={signupErrors.email}
                    disabled={loading}
                    placeholder="nom@exemple.com"
                    required
                    autoComplete="email"
                    icon={Mail}
                  />

                  <CleanAuthField
                    id="signup-password"
                    label="Mot de passe"
                    type={showSignupPwd ? "text" : "password"}
                    value={signupPassword}
                    onChange={setSignupPassword}
                    error={signupErrors.password}
                    disabled={loading}
                    placeholder="Min. 8 caractères"
                    required
                    autoComplete="new-password"
                    icon={Lock}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowSignupPwd((p) => !p)}
                        aria-label={showSignupPwd ? "Masquer" : "Afficher"}
                        disabled={loading}
                        className="text-[#94A3B8] hover:text-[#0B2A5B] transition-colors p-1 cursor-pointer"
                      >
                        {showSignupPwd ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                      </button>
                    }
                  />

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-[#DC2626] hover:bg-red-700 active:scale-[0.98] text-white text-sm font-bold tracking-wide shadow-xs disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4.5 h-4.5 animate-spin" />
                        <span>Création du compte...</span>
                      </>
                    ) : (
                      <span>Créer mon compte</span>
                    )}
                  </button>
                </motion.form>
              )}

              {mode === "forgot-password" && (
                /* Forgot Password Form */
                <motion.div
                  key="clean-forgot-form"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {forgotSubmitted ? (
                    <div className="text-center py-4 space-y-4">
                      <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center justify-center text-emerald-600">
                        <Mail className="w-6 h-6" strokeWidth={2} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#0F172A] mb-1">
                          Lien envoyé
                        </h3>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          Si un compte correspond à <strong className="text-[#0F172A]">{forgotEmail}</strong>, vous recevrez un email contenant les instructions pour réinitialiser votre mot de passe.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotSubmitted(false)
                          setMode("login")
                        }}
                        className="w-full h-11 rounded-xl bg-[#F6F8FC] hover:bg-[#EEF3FB] border border-[#E2E8F0] text-[#0B2A5B] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Retour à la connexion
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleForgotPassword} noValidate className="flex flex-col gap-4">
                      <CleanAuthField
                        id="forgot-email"
                        label="Votre adresse email"
                        type="email"
                        value={forgotEmail}
                        onChange={setForgotEmail}
                        error={forgotError}
                        disabled={loading}
                        placeholder="nom@exemple.com"
                        required
                        autoComplete="email"
                        icon={Mail}
                      />

                      <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-[#DC2626] hover:bg-red-700 active:scale-[0.98] text-white text-sm font-bold tracking-wide shadow-xs disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4.5 h-4.5 animate-spin" />
                            <span>Envoi en cours...</span>
                          </>
                        ) : (
                          <span>Envoyer le lien</span>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => setMode("login")}
                        className="text-xs text-[#475569] hover:text-[#0B2A5B] transition-colors text-center cursor-pointer mt-1"
                      >
                        Annuler et revenir
                      </button>
                    </form>
                  )}
                </motion.div>
              )}

              {mode === "reset-password" && (
                /* Reset Password Form */
                <motion.form
                  key="clean-reset-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleResetPassword}
                  noValidate
                  className="flex flex-col gap-4"
                >
                  <CleanAuthField
                    id="reset-new-pwd"
                    label="Nouveau mot de passe"
                    type={showResetPwd ? "text" : "password"}
                    value={resetPassword}
                    onChange={setResetPassword}
                    error={resetError}
                    disabled={loading}
                    placeholder="Min. 8 caractères"
                    required
                    autoComplete="new-password"
                    icon={KeyRound}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowResetPwd((p) => !p)}
                        aria-label={showResetPwd ? "Masquer" : "Afficher"}
                        disabled={loading}
                        className="text-[#94A3B8] hover:text-[#0B2A5B] transition-colors p-1 cursor-pointer"
                      >
                        {showResetPwd ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                      </button>
                    }
                  />

                  <CleanAuthField
                    id="reset-confirm-pwd"
                    label="Confirmer le mot de passe"
                    type={showResetPwd ? "text" : "password"}
                    value={resetConfirmPassword}
                    onChange={setResetConfirmPassword}
                    disabled={loading}
                    placeholder="Répétez le mot de passe"
                    required
                    autoComplete="new-password"
                    icon={KeyRound}
                  />

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-[#DC2626] hover:bg-red-700 active:scale-[0.98] text-white text-sm font-bold tracking-wide shadow-xs disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4.5 h-4.5 animate-spin" />
                        <span>Mise à jour en cours...</span>
                      </>
                    ) : (
                      <span>Mettre à jour le mot de passe</span>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          )}

        </div>
      </div>
    </motion.div>
  )
}
