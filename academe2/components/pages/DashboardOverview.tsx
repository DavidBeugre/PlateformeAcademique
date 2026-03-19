'use client'

import { School, Building2, UserCheck, GraduationCap, BookOpen, TrendingUp, Award, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn, getRoleLabel, getRoleColor } from '@/lib/utils'

const roleWelcome: Record<string, string> = {
  ADMIN: 'Vous avez accès complet à toutes les fonctionnalités.',
  CHEF_DEPARTEMENT: 'Gérez votre département et vos enseignants.',
  ENSEIGNANT: 'Consultez votre profil et saisissez les notes.',
  ETUDIANT: 'Consultez vos notes et votre moyenne générale.',
}

function StatCard({ label, value, icon: Icon, sub, accent, delay }: any) {
  return (
    <div
      className={cn(
        "rounded-xl border p-5 animate-fade-up",
        accent ? "bg-primary border-primary/50 glow-amber" : "bg-card border-border"
      )}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="flex items-start justify-between mb-4">
        <p className={cn("text-xs font-medium uppercase tracking-wide", accent ? "text-primary-foreground/70" : "text-muted-foreground")}>
          {label}
        </p>
        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center",
          accent ? "bg-primary-foreground/15" : "bg-secondary"
        )}>
          <Icon className={cn("w-4 h-4", accent ? "text-primary-foreground" : "text-muted-foreground")} />
        </div>
      </div>
      <p className={cn("text-3xl font-semibold tabular-nums", accent ? "text-primary-foreground" : "text-foreground")}>
        {value}
      </p>
      {sub && <p className={cn("text-xs mt-1", accent ? "text-primary-foreground/60" : "text-muted-foreground")}>{sub}</p>}
    </div>
  )
}

export function DashboardOverview({ stats, topStudents, role, userName }: {
  stats: { colleges: number; departements: number; enseignants: number; etudiants: number; matieres: number }
  topStudents: any[]
  role: string
  userName: string
}) {
  const adminStats = [
    { label: 'Collèges', value: stats.colleges, icon: School, sub: 'Établissements', delay: 0 },
    { label: 'Départements', value: stats.departements, icon: Building2, sub: 'Unités pédagogiques', delay: 100 },
    { label: 'Enseignants', value: stats.enseignants, icon: UserCheck, sub: 'Corps enseignant', accent: true, delay: 200 },
    { label: 'Étudiants', value: stats.etudiants, icon: GraduationCap, sub: 'Inscrits', delay: 300 },
    { label: 'Matières', value: stats.matieres, icon: BookOpen, sub: 'Cours dispensés', delay: 400 },
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Welcome */}
      <div className="animate-fade-up">
        <div className="flex items-start gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-xs text-muted-foreground uppercase tracking-widest">Bienvenue</p>
              <span className={cn("text-xs font-medium", getRoleColor(role))}>— {getRoleLabel(role)}</span>
            </div>
            <h1 className="font-display text-3xl italic">
              {userName.split(' ')[0]}<span className="text-primary">.</span>
            </h1>
            <p className="text-muted-foreground text-sm mt-1">{roleWelcome[role]}</p>
          </div>
        </div>
      </div>

      {/* Stats grid - only for admin/chef */}
      {['ADMIN', 'CHEF_DEPARTEMENT'].includes(role) && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {adminStats.map(s => <StatCard key={s.label} {...s} />)}
        </div>
      )}

      {/* Enseignant view */}
      {role === 'ENSEIGNANT' && (
        <div className="grid sm:grid-cols-2 gap-3">
          <StatCard label="Étudiants" value={stats.etudiants} icon={GraduationCap} sub="À gérer" delay={0} />
          <StatCard label="Matières" value={stats.matieres} icon={BookOpen} sub="Disponibles" delay={100} />
        </div>
      )}

      {/* Top students */}
      {['ADMIN', 'CHEF_DEPARTEMENT', 'ENSEIGNANT'].includes(role) && topStudents.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5 animate-fade-up" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold">Meilleurs étudiants</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Classement par moyenne pondérée</p>
            </div>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="space-y-2">
            {topStudents.map((etu, i) => (
              <div key={etu.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                <div className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                  i === 0 ? "bg-amber-500/20 text-amber-400" :
                  i === 1 ? "bg-slate-500/20 text-slate-400" :
                  i === 2 ? "bg-orange-500/20 text-orange-400" :
                  "bg-muted text-muted-foreground"
                )}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{etu.prenom} {etu.nom}</p>
                  <p className="text-xs text-muted-foreground">{etu.notes.length} matière{etu.notes.length !== 1 ? 's' : ''} · {etu.college?.nom}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-20 h-1 bg-secondary rounded-full overflow-hidden hidden sm:block">
                    <div
                      className={cn("h-full rounded-full", etu.moyenne >= 14 ? "bg-emerald-500" : etu.moyenne >= 10 ? "bg-amber-500" : "bg-red-500")}
                      style={{ width: `${(etu.moyenne / 20) * 100}%` }}
                    />
                  </div>
                  <Badge variant={etu.moyenne >= 14 ? "success" : etu.moyenne >= 10 ? "warning" : "destructive"} className="font-mono">
                    {etu.moyenne?.toFixed(2)}/20
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Etudiant specific */}
      {role === 'ETUDIANT' && (
        <div className="rounded-xl border border-border bg-card p-6 text-center animate-fade-up">
          <div className="w-16 h-16 rounded-full bg-violet-500/15 flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-8 h-8 text-violet-400" />
          </div>
          <h3 className="font-semibold text-lg">Espace Étudiant</h3>
          <p className="text-muted-foreground text-sm mt-2">
            Consultez vos notes, votre moyenne générale et les matières dans lesquelles vous n'avez pas encore été noté via le menu <strong>Notes & Moyennes</strong>.
          </p>
        </div>
      )}
    </div>
  )
}
