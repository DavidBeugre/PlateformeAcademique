import { prisma } from './lib/prisma'
import bcrypt from 'bcryptjs'

async function main() {
  const hashedPassword = await bcrypt.hash('123456', 10)

  await prisma.user.create({
    data: {
      email: 'test@example.com',
      password: hashedPassword,
      prenom: 'Test',
      nom: 'User',
      role: 'ETUDIANT',
    },
  })

  console.log('✅ Utilisateur test créé !')
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect())