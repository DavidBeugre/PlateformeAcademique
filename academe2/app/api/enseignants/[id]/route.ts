import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  const enseignantId = (session?.user as any)?.enseignantId

  // Enseignant can update only themselves (coordinates only), chef/admin can update all
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const body = await request.json()

  if (role === 'ENSEIGNANT') {
    // Only can update tel
    if (enseignantId !== params.id) return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    const ens = await prisma.enseignant.update({
      where: { id: params.id },
      data: { tel: body.tel }
    })
    return NextResponse.json(ens)
  }

  if (!['ADMIN', 'CHEF_DEPARTEMENT'].includes(role)) {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  const ens = await prisma.enseignant.update({
    where: { id: params.id },
    data: {
      nom: body.nom, prenom: body.prenom, tel: body.tel,
      indice: body.indice ? parseInt(body.indice) : undefined,
      grade: body.grade,
      matiereId: body.matiereId || null,
      departementId: body.departementId,
    }
  })
  return NextResponse.json(ens)
}
