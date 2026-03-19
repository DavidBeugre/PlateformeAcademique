import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const matieres = await prisma.matiere.findMany({
    include: {
      salle: true,
      enseignants: { select: { id: true, nom: true, prenom: true } },
      notes: true,
      _count: { select: { enseignants: true, notes: true } }
    },
    orderBy: { nom: 'asc' }
  })

  const enriched = matieres.map(m => {
    const notes = m.notes
    const totalCoef = notes.reduce((s) => s + m.coefficient, 0)
    const moyenne = notes.length > 0 ? notes.reduce((s, n) => s + n.valeur, 0) / notes.length : null
    return { ...m, moyenne }
  })

  return NextResponse.json(enriched)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || !['ADMIN', 'CHEF_DEPARTEMENT'].includes(role)) {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  const body = await request.json()
  if (!body.nom) return NextResponse.json({ error: 'Nom requis' }, { status: 400 })

  const matiere = await prisma.matiere.create({
    data: {
      nom: body.nom,
      code: body.code || null,
      coefficient: parseFloat(body.coefficient) || 1,
      salleId: body.salleId || null,
    },
    include: { salle: true }
  })
  return NextResponse.json(matiere, { status: 201 })
}
