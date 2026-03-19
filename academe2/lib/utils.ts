import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getMoyenne(notes: { valeur: number; matiere?: { coefficient?: number } }[]) {
  if (notes.length === 0) return null
  const totalCoef = notes.reduce((s, n) => s + (n.matiere?.coefficient ?? 1), 0)
  const totalPoints = notes.reduce((s, n) => s + n.valeur * (n.matiere?.coefficient ?? 1), 0)
  return totalCoef > 0 ? totalPoints / totalCoef : null
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function getRoleLabel(role: string) {
  const map: Record<string, string> = {
    ADMIN: 'Administrateur',
    CHEF_DEPARTEMENT: 'Chef de Département',
    ENSEIGNANT: 'Enseignant',
    ETUDIANT: 'Étudiant',
  }
  return map[role] || role
}

export function getRoleColor(role: string) {
  const map: Record<string, string> = {
    ADMIN: 'text-amber-400',
    CHEF_DEPARTEMENT: 'text-blue-400',
    ENSEIGNANT: 'text-emerald-400',
    ETUDIANT: 'text-violet-400',
  }
  return map[role] || 'text-gray-400'
}
