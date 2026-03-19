import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const role = (session.user as any).role
  const etudiantId = (session.user as any).etudiantId

  let where: any = {}
  if (role === 'ETUDIANT') {
    where = { id: etudiantId }
  }

  const etudiants = await prisma.etudiant.findMany({
    where,
    include: {
      college: true,
      notes: { include: { matiere: true } },
    },
    orderBy: [{ nom: 'asc' }, { prenom: 'asc' }]
  })

  const enriched = etudiants.map(e => {
    const notes = e.notes
    const totalCoef = notes.reduce((s, n) => s + (n.matiere?.coefficient ?? 1), 0)
    const totalPoints = notes.reduce((s, n) => s + n.valeur * (n.matiere?.coefficient ?? 1), 0)
    const moyenne = notes.length > 0 && totalCoef > 0 ? totalPoints / totalCoef : null
    return { ...e, moyenne }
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
  const required = ['nom', 'prenom', 'mail', 'matricule', 'anneeEntree', 'collegeId']
  for (const f of required) {
    if (!body[f]) return NextResponse.json({ error: `Champ requis: ${f}` }, { status: 400 })
  }

  try {
    const user = await prisma.user.create({
      data: {
        email: body.mail,
        password: bcrypt.hashSync(body.password || 'changeme123', 10),
        role: 'ETUDIANT',
        nom: body.nom, prenom: body.prenom,
      }
    })

    const etu = await prisma.etudiant.create({
      data: {
        matricule: body.matricule,
        nom: body.nom, prenom: body.prenom,
        tel: body.tel, mail: body.mail,
        anneeEntree: parseInt(body.anneeEntree),
        dateNaissance: body.dateNaissance ? new Date(body.dateNaissance) : null,
        collegeId: body.collegeId,
        userId: user.id,
      },
      include: { college: true }
    })
    return NextResponse.json(etu, { status: 201 })
  } catch (e: any) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Email ou matricule déjà utilisé' }, { status: 400 })
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
