import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const salles = await prisma.salle.findMany({ include: { matieres: true }, orderBy: { nom: 'asc' } })
  return NextResponse.json(salles)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || !['ADMIN', 'CHEF_DEPARTEMENT'].includes(role)) {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }
  const body = await request.json()
  const salle = await prisma.salle.create({ data: { nom: body.nom, capacite: parseInt(body.capacite) } })
  return NextResponse.json(salle, { status: 201 })
}
