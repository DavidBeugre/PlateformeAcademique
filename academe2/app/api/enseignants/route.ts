import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const role = (session.user as any).role
  const departementId = (session.user as any).departementId

  // Chef de département sees only their dept, enseignant sees only themselves
  let where: any = {}
  if (role === 'CHEF_DEPARTEMENT' && departementId) {
    where = { departementId }
  } else if (role === 'ENSEIGNANT') {
    const enseignantId = (session.user as any).enseignantId
    where = { id: enseignantId }
  }

  const enseignants = await prisma.enseignant.findMany({
    where,
    include: {
      departement: { include: { college: true } },
      matiere: { include: { salle: true } },
      responsableDe: true,
    },
    orderBy: [{ nom: 'asc' }, { prenom: 'asc' }]
  })
  return NextResponse.json(enseignants)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || !['ADMIN', 'CHEF_DEPARTEMENT'].includes(role)) {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  const body = await request.json()
  const required = ['nom', 'prenom', 'mail', 'matricule', 'datePriseFunction', 'indice', 'departementId']
  for (const f of required) {
    if (!body[f]) return NextResponse.json({ error: `Champ requis: ${f}` }, { status: 400 })
  }

  try {
    // Create user account
    const user = await prisma.user.create({
      data: {
        email: body.mail,
        password: bcrypt.hashSync(body.password || 'changeme123', 10),
        role: body.isChef ? 'CHEF_DEPARTEMENT' : 'ENSEIGNANT',
        nom: body.nom,
        prenom: body.prenom,
      }
    })

    const ens = await prisma.enseignant.create({
      data: {
        matricule: body.matricule,
        nom: body.nom, prenom: body.prenom,
        tel: body.tel, mail: body.mail,
        datePriseFunction: new Date(body.datePriseFunction),
        indice: parseInt(body.indice),
        grade: body.grade,
        departementId: body.departementId,
        matiereId: body.matiereId || null,
        userId: user.id,
      },
      include: { departement: { include: { college: true } }, matiere: true }
    })
    return NextResponse.json(ens, { status: 201 })
  } catch (e: any) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Email ou matricule déjà utilisé' }, { status: 400 })
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
