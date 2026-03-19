import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const role = (session.user as any).role
  const etudiantId = (session.user as any).etudiantId

  let where: any = {}
  if (role === 'ETUDIANT') {
    where = { etudiantId }
  }

  const notes = await prisma.note.findMany({
    where,
    include: { etudiant: true, matiere: true },
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(notes)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  // Enseignants and above can enter notes
  if (!session || role === 'ETUDIANT') {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  const body = await request.json()
  if (!body.etudiantId || !body.matiereId || body.valeur === undefined) {
    return NextResponse.json({ error: 'Données manquantes' }, { status: 400 })
  }

  const valeur = parseFloat(body.valeur)
  if (isNaN(valeur) || valeur < 0 || valeur > 20) {
    return NextResponse.json({ error: 'Note invalide (0–20)' }, { status: 400 })
  }

  const note = await prisma.note.upsert({
    where: { etudiantId_matiereId: { etudiantId: body.etudiantId, matiereId: body.matiereId } },
    update: { valeur },
    create: { valeur, etudiantId: body.etudiantId, matiereId: body.matiereId },
    include: { etudiant: true, matiere: true }
  })
  return NextResponse.json(note, { status: 201 })
}
