import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { DashboardOverview } from '@/components/pages/DashboardOverview'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role

  // Fetch stats server-side
  const [colleges, departements, enseignants, etudiants, matieres, notes] = await Promise.all([
    prisma.college.count(),
    prisma.departement.count(),
    prisma.enseignant.count(),
    prisma.etudiant.count(),
    prisma.matiere.count(),
    prisma.note.findMany({ include: { matiere: true } }),
  ])

  // Top students
  const topStudents = await prisma.etudiant.findMany({
    take: 5,
    include: { notes: { include: { matiere: true } }, college: true },
  })

  const enrichedStudents = topStudents.map(e => {
    const totalCoef = e.notes.reduce((s, n) => s + (n.matiere?.coefficient ?? 1), 0)
    const totalPoints = e.notes.reduce((s, n) => s + n.valeur * (n.matiere?.coefficient ?? 1), 0)
    const moyenne = e.notes.length > 0 && totalCoef > 0 ? totalPoints / totalCoef : null
    return { ...e, moyenne }
  }).filter(e => e.moyenne !== null).sort((a, b) => (b.moyenne ?? 0) - (a.moyenne ?? 0)).slice(0, 5)

  return (
    <DashboardOverview
      stats={{ colleges, departements, enseignants, etudiants, matieres }}
      topStudents={enrichedStudents}
      role={role}
      userName={session?.user?.name || ''}
    />
  )
}
