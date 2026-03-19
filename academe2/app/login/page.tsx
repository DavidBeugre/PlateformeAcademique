'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, GraduationCap, Loader2, AlertCircle } from 'lucide-react'

const DEMO_ACCOUNTS = [
  { role: 'Administrateur', email: 'admin@uici.ac.ma', password: 'admin123', color: 'amber' },
  { role: 'Chef de Département', email: 'a.benali@uici.ac.ma', password: 'prof123', color: 'blue' },
  { role: 'Enseignant', email: 'f.karim@uici.ac.ma', password: 'prof123', color: 'emerald' },
  { role: 'Étudiant', email: 'y.alami@etud.uici.ac.ma', password: 'etud123', color: 'violet' },
]

const colorMap: Record<string, string> = {
  amber: 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20',
  blue: 'bg-blue-500/10 border-blue-500/30 text-blue-400 hover:bg-blue-500/20',
  emerald: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20',
  violet: 'bg-violet-500/10 border-violet-500/30 text-violet-400 hover:bg-violet-500/20',
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await signIn('credentials', {
      email, password, redirect: false
    })
    setLoading(false)
    if (res?.ok) {
      router.push('/dashboard')
    } else {
      setError('Email ou mot de passe incorrect.')
    }
  }

  function fillDemo(account: typeof DEMO_ACCOUNTS[0]) {
    setEmail(account.email)
    setPassword(account.password)
    setError('')
  }

  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-2">
      {/* Left — Branding */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-card border-r border-border overflow-hidden">
        {/* Grid bg */}
        <div className="absolute inset-0 grid-bg opacity-30" />

        {/* Top glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl italic">Académe</span>
          </div>

          <div className="space-y-4 animate-fade-up">
            <p className="text-muted-foreground text-sm uppercase tracking-widest font-medium">
              Plateforme académique
            </p>
            <h1 className="font-display text-5xl italic leading-tight text-foreground">
              Gérez votre<br />
              <span className="text-primary">établissement</span><br />
              avec précision.
            </h1>
            <p className="text-muted-foreground max-w-sm leading-relaxed mt-4">
              Un système complet pour les collèges, départements, enseignants et étudiants de l'UICI.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="relative z-10 grid grid-cols-3 gap-4 animate-fade-up" style={{ animationDelay: '200ms' }}>
          {[
            { label: 'Modules', value: '6' },
            { label: 'Rôles', value: '4' },
            { label: 'Sécurisé', value: '✓' },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-border bg-background/40 p-4">
              <p className="text-2xl font-semibold text-primary">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right — Login form */}
      <div className="flex flex-col justify-center p-8 lg:p-16">
        <div className="w-full max-w-md mx-auto space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display text-lg italic">Académe UICI</span>
          </div>

          <div className="animate-fade-up">
            <h2 className="text-2xl font-semibold">Connexion</h2>
            <p className="text-muted-foreground text-sm mt-1">Entrez vos identifiants pour accéder à votre espace.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 animate-fade-up" style={{ animationDelay: '100ms' }}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Adresse email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="vous@uici.ac.ma"
                required
                className="w-full h-11 px-4 rounded-lg border border-border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Mot de passe</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full h-11 px-4 pr-11 rounded-lg border border-border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="animate-fade-up" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">Comptes de démonstration</span>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map(acc => (
                <button
                  key={acc.email}
                  onClick={() => fillDemo(acc)}
                  className={`border rounded-lg p-3 text-left text-xs transition-all ${colorMap[acc.color]}`}
                >
                  <p className="font-semibold">{acc.role}</p>
                  <p className="opacity-70 truncate mt-0.5">{acc.email}</p>
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center mt-3">
              Cliquez sur un compte pour pré-remplir le formulaire
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
