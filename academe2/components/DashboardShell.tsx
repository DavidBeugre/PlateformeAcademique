'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  LayoutDashboard, GraduationCap, UserCheck, BookOpen,
  Building2, Award, School, ChevronRight, LogOut,
  Menu, X, Users, MapPin
} from 'lucide-react'
import { cn, getRoleLabel, getRoleColor } from '@/lib/utils'

const allNav = [
  { id: 'dashboard', label: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'CHEF_DEPARTEMENT', 'ENSEIGNANT', 'ETUDIANT'] },
  { id: 'colleges', label: 'Collèges', href: '/dashboard/colleges', icon: School, roles: ['ADMIN'] },
  { id: 'departements', label: 'Départements', href: '/dashboard/departements', icon: Building2, roles: ['ADMIN', 'CHEF_DEPARTEMENT'] },
  { id: 'enseignants', label: 'Enseignants', href: '/dashboard/enseignants', icon: UserCheck, roles: ['ADMIN', 'CHEF_DEPARTEMENT', 'ENSEIGNANT'] },
  { id: 'etudiants', label: 'Étudiants', href: '/dashboard/etudiants', icon: GraduationCap, roles: ['ADMIN', 'CHEF_DEPARTEMENT', 'ENSEIGNANT', 'ETUDIANT'] },
  { id: 'matieres', label: 'Matières & Salles', href: '/dashboard/matieres', icon: BookOpen, roles: ['ADMIN', 'CHEF_DEPARTEMENT', 'ENSEIGNANT'] },
  { id: 'notes', label: 'Notes & Moyennes', href: '/dashboard/notes', icon: Award, roles: ['ADMIN', 'CHEF_DEPARTEMENT', 'ENSEIGNANT', 'ETUDIANT'] },
]

const roleIconColor: Record<string, string> = {
  ADMIN: 'bg-amber-500/20 text-amber-400',
  CHEF_DEPARTEMENT: 'bg-blue-500/20 text-blue-400',
  ENSEIGNANT: 'bg-emerald-500/20 text-emerald-400',
  ETUDIANT: 'bg-violet-500/20 text-violet-400',
}

export function DashboardShell({ children, session }: { children: React.ReactNode; session: any }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const role = session.user?.role || 'ETUDIANT'
  const name = session.user?.name || ''
  const email = session.user?.email || ''

  const nav = allNav.filter(n => n.roles.includes(role))

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 ease-in-out",
        "lg:translate-x-0 lg:static",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <School className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <p className="font-display text-base italic">Académe</p>
              <p className="text-[10px] text-muted-foreground">UICI · ISN 2025</p>
            </div>
          </div>
        </div>

        {/* User */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className={cn("w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0", roleIconColor[role] || 'bg-muted text-foreground')}>
              {name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{name}</p>
              <p className={cn("text-[10px] font-medium", getRoleColor(role))}>{getRoleLabel(role)}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {nav.map(item => {
            const Icon = item.icon
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                  active
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
                {active && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-60" />}
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-border">
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-14 border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-30 flex items-center px-4 gap-4">
          <button className="lg:hidden p-1.5 rounded-md hover:bg-muted" onClick={() => setOpen(!open)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2 text-sm flex-1">
            <span className="text-muted-foreground hidden sm:inline">Académe</span>
            <ChevronRight className="w-3 h-3 text-muted-foreground hidden sm:inline" />
            <span className="font-medium capitalize">
              {nav.find(n => pathname === n.href || (n.href !== '/dashboard' && pathname.startsWith(n.href)))?.label || 'Tableau de bord'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className={cn("text-xs px-2 py-1 rounded-full border font-medium",
              role === 'ADMIN' ? 'role-admin' :
              role === 'CHEF_DEPARTEMENT' ? 'role-chef' :
              role === 'ENSEIGNANT' ? 'role-enseignant' :
              'role-etudiant'
            )}>
              {getRoleLabel(role)}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
