import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const colleges = await prisma.college.findMany({
    include: {
      _count: { select: { departements: true, etudiants: true } }
    },
    orderBy: { nom: 'asc' }
  })
  return NextResponse.json(colleges)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  const body = await request.json()
  if (!body.nom) return NextResponse.json({ error: 'Nom requis' }, { status: 400 })

  const college = await prisma.college.create({
    data: { nom: body.nom, siteInternet: body.siteInternet || null }
  })
  return NextResponse.json(college, { status: 201 })
}
