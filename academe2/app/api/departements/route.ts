import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const departements = await prisma.departement.findMany({
    include: {
      college: true,
      responsable: true,
      enseignants: { include: { matiere: { include: { notes: true } } } },
      _count: { select: { enseignants: true } }
    },
    orderBy: { nom: 'asc' }
  })

  const enriched = departements.map(dept => {
    const allNotes: number[] = []
    dept.enseignants.forEach(e => {
      if (e.matiere) e.matiere.notes.forEach(n => allNotes.push(n.valeur))
    })
    const moyenne = allNotes.length > 0 ? allNotes.reduce((s, v) => s + v, 0) / allNotes.length : null
    return { ...dept, moyenne }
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
  if (!body.nom || !body.code || !body.collegeId) {
    return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 })
  }

  try {
    const dept = await prisma.departement.create({
      data: { nom: body.nom, code: body.code, collegeId: body.collegeId },
      include: { college: true }
    })
    return NextResponse.json(dept, { status: 201 })
  } catch (e: any) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Ce code de département existe déjà' }, { status: 400 })
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
