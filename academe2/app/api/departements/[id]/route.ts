import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || !['ADMIN', 'CHEF_DEPARTEMENT'].includes(role)) {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  const body = await request.json()

  // If changing responsable, first clear any existing responsable link
  if (body.responsableId) {
    // Remove previous link if the new responsable was responsable of another dept
    await prisma.departement.updateMany({
      where: { responsableId: body.responsableId, id: { not: params.id } },
      data: { responsableId: null }
    })
  }

  try {
    const dept = await prisma.departement.update({
      where: { id: params.id },
      data: {
        nom: body.nom,
        code: body.code,
        responsableId: body.responsableId || null,
      },
      include: { college: true, responsable: true }
    })
    return NextResponse.json(dept)
  } catch (e: any) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Responsable déjà affecté à un autre département' }, { status: 400 })
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  const dept = await prisma.departement.findUnique({
    where: { id: params.id },
    include: { _count: { select: { enseignants: true } } }
  })

  if (dept?._count?.enseignants && dept._count.enseignants > 0) {
    return NextResponse.json({ error: 'Impossible de supprimer un département avec des enseignants rattachés' }, { status: 400 })
  }

  await prisma.departement.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
