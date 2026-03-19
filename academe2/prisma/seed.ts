import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Clean
  await prisma.note.deleteMany()
  await prisma.etudiant.deleteMany()
  await prisma.enseignant.deleteMany()
  await prisma.matiere.deleteMany()
  await prisma.salle.deleteMany()
  await prisma.departement.deleteMany()
  await prisma.college.deleteMany()
  await prisma.user.deleteMany()

  const hash = (p: string) => bcrypt.hashSync(p, 10)

  // Admin user
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@uici.ac.ma',
      password: hash('admin123'),
      role: 'ADMIN',
      nom: 'Directeur',
      prenom: 'Ahmed',
    }
  })

  // College
  const college = await prisma.college.create({
    data: { nom: 'Collège UICI - Campus Principal', siteInternet: 'https://uici.ac.ma' }
  })

  // Salles
  const salleA = await prisma.salle.create({ data: { nom: 'Salle A101', capacite: 35 } })
  const salleB = await prisma.salle.create({ data: { nom: 'Salle B203', capacite: 45 } })
  const salleC = await prisma.salle.create({ data: { nom: 'Amphithéâtre 1', capacite: 150 } })
  const salleD = await prisma.salle.create({ data: { nom: 'Labo Informatique', capacite: 25 } })

  // Matières
  const maths = await prisma.matiere.create({ data: { nom: 'Mathématiques', code: 'MAT101', coefficient: 3, salleId: salleA.id } })
  const info = await prisma.matiere.create({ data: { nom: 'Informatique', code: 'INF201', coefficient: 3, salleId: salleD.id } })
  const physique = await prisma.matiere.create({ data: { nom: 'Physique', code: 'PHY101', coefficient: 2, salleId: salleC.id } })
  const anglais = await prisma.matiere.create({ data: { nom: 'Anglais', code: 'ANG101', coefficient: 2, salleId: salleB.id } })
  const algo = await prisma.matiere.create({ data: { nom: 'Algorithmique', code: 'INF301', coefficient: 3, salleId: salleD.id } })

  // Départements (sans responsable d'abord)
  const deptInfo = await prisma.departement.create({
    data: { nom: 'Informatique & Systèmes', code: 'INFO', collegeId: college.id }
  })
  const deptSciences = await prisma.departement.create({
    data: { nom: 'Sciences Fondamentales', code: 'SCI', collegeId: college.id }
  })
  const deptLangues = await prisma.departement.create({
    data: { nom: 'Langues & Communication', code: 'LANG', collegeId: college.id }
  })

  // Enseignants + Users
  const profUser1 = await prisma.user.create({
    data: { email: 'a.benali@uici.ac.ma', password: hash('prof123'), role: 'CHEF_DEPARTEMENT', nom: 'Benali', prenom: 'Ahmed' }
  })
  const prof1 = await prisma.enseignant.create({
    data: {
      matricule: 'ENS-001',
      nom: 'Benali', prenom: 'Ahmed',
      tel: '0612345678', mail: 'a.benali@uici.ac.ma',
      datePriseFunction: new Date('2015-09-01'),
      indice: 500, grade: 'Professeur',
      departementId: deptInfo.id,
      matiereId: info.id,
      userId: profUser1.id,
    }
  })

  const profUser2 = await prisma.user.create({
    data: { email: 'f.karim@uici.ac.ma', password: hash('prof123'), role: 'ENSEIGNANT', nom: 'Karim', prenom: 'Fatima' }
  })
  const prof2 = await prisma.enseignant.create({
    data: {
      matricule: 'ENS-002',
      nom: 'Karim', prenom: 'Fatima',
      tel: '0623456789', mail: 'f.karim@uici.ac.ma',
      datePriseFunction: new Date('2018-09-01'),
      indice: 420, grade: 'Maître de conférences',
      departementId: deptSciences.id,
      matiereId: maths.id,
      userId: profUser2.id,
    }
  })

  const profUser3 = await prisma.user.create({
    data: { email: 'm.rousseau@uici.ac.ma', password: hash('prof123'), role: 'ENSEIGNANT', nom: 'Rousseau', prenom: 'Marie' }
  })
  const prof3 = await prisma.enseignant.create({
    data: {
      matricule: 'ENS-003',
      nom: 'Rousseau', prenom: 'Marie',
      tel: '0634567890', mail: 'm.rousseau@uici.ac.ma',
      datePriseFunction: new Date('2020-09-01'),
      indice: 350, grade: 'Assistant',
      departementId: deptLangues.id,
      matiereId: anglais.id,
      userId: profUser3.id,
    }
  })

  const profUser4 = await prisma.user.create({
    data: { email: 'o.tazi@uici.ac.ma', password: hash('prof123'), role: 'CHEF_DEPARTEMENT', nom: 'Tazi', prenom: 'Omar' }
  })
  const prof4 = await prisma.enseignant.create({
    data: {
      matricule: 'ENS-004',
      nom: 'Tazi', prenom: 'Omar',
      tel: '0645678901', mail: 'o.tazi@uici.ac.ma',
      datePriseFunction: new Date('2012-09-01'),
      indice: 600, grade: 'Professeur Habilité',
      departementId: deptSciences.id,
      matiereId: physique.id,
      userId: profUser4.id,
    }
  })

  const profUser5 = await prisma.user.create({
    data: { email: 'k.alaoui@uici.ac.ma', password: hash('prof123'), role: 'ENSEIGNANT', nom: 'Alaoui', prenom: 'Khalid' }
  })
  await prisma.enseignant.create({
    data: {
      matricule: 'ENS-005',
      nom: 'Alaoui', prenom: 'Khalid',
      tel: '0656789012', mail: 'k.alaoui@uici.ac.ma',
      datePriseFunction: new Date('2019-09-01'),
      indice: 380, grade: 'Maître assistant',
      departementId: deptInfo.id,
      matiereId: algo.id,
      userId: profUser5.id,
    }
  })

  // Set responsables
  await prisma.departement.update({ where: { id: deptInfo.id }, data: { responsableId: prof1.id } })
  await prisma.departement.update({ where: { id: deptSciences.id }, data: { responsableId: prof4.id } })
  await prisma.departement.update({ where: { id: deptLangues.id }, data: { responsableId: prof3.id } })

  // Etudiants + Users
  const etuUser1 = await prisma.user.create({
    data: { email: 'y.alami@etud.uici.ac.ma', password: hash('etud123'), role: 'ETUDIANT', nom: 'Alami', prenom: 'Youssef' }
  })
  const etu1 = await prisma.etudiant.create({
    data: {
      matricule: 'ETU-2022-001',
      nom: 'Alami', prenom: 'Youssef',
      tel: '0667890123', mail: 'y.alami@etud.uici.ac.ma',
      anneeEntree: 2022,
      dateNaissance: new Date('2004-03-15'),
      collegeId: college.id,
      userId: etuUser1.id,
    }
  })

  const etuUser2 = await prisma.user.create({
    data: { email: 'n.saidi@etud.uici.ac.ma', password: hash('etud123'), role: 'ETUDIANT', nom: 'Saidi', prenom: 'Nadia' }
  })
  const etu2 = await prisma.etudiant.create({
    data: {
      matricule: 'ETU-2021-002',
      nom: 'Saidi', prenom: 'Nadia',
      tel: '0678901234', mail: 'n.saidi@etud.uici.ac.ma',
      anneeEntree: 2021,
      dateNaissance: new Date('2003-07-22'),
      collegeId: college.id,
      userId: etuUser2.id,
    }
  })

  const etuUser3 = await prisma.user.create({
    data: { email: 'k.mouss@etud.uici.ac.ma', password: hash('etud123'), role: 'ETUDIANT', nom: 'Mouss', prenom: 'Karim' }
  })
  const etu3 = await prisma.etudiant.create({
    data: {
      matricule: 'ETU-2023-003',
      nom: 'Mouss', prenom: 'Karim',
      tel: '0689012345', mail: 'k.mouss@etud.uici.ac.ma',
      anneeEntree: 2023,
      dateNaissance: new Date('2005-01-10'),
      collegeId: college.id,
      userId: etuUser3.id,
    }
  })

  // Notes
  await prisma.note.createMany({
    data: [
      { valeur: 15.5, etudiantId: etu1.id, matiereId: maths.id },
      { valeur: 12.0, etudiantId: etu1.id, matiereId: info.id },
      { valeur: 17.0, etudiantId: etu1.id, matiereId: physique.id },
      { valeur: 13.5, etudiantId: etu1.id, matiereId: anglais.id },
      { valeur: 14.0, etudiantId: etu2.id, matiereId: maths.id },
      { valeur: 18.5, etudiantId: etu2.id, matiereId: info.id },
      { valeur: 11.0, etudiantId: etu2.id, matiereId: anglais.id },
      { valeur: 16.0, etudiantId: etu2.id, matiereId: algo.id },
      { valeur: 9.5,  etudiantId: etu3.id, matiereId: maths.id },
      { valeur: 13.0, etudiantId: etu3.id, matiereId: anglais.id },
    ]
  })

  console.log('✅ Seed completed!')
  console.log('\n📋 Comptes de démonstration:')
  console.log('  Admin         : admin@uici.ac.ma         / admin123')
  console.log('  Chef de dept  : a.benali@uici.ac.ma      / prof123')
  console.log('  Enseignant    : f.karim@uici.ac.ma        / prof123')
  console.log('  Étudiant      : y.alami@etud.uici.ac.ma  / etud123')
}

main().catch(console.error).finally(() => prisma.$disconnect())
