import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const hashedPassword = await bcrypt.hash('123456', 10)

  await prisma.user.create({
    data: {
      email: 'test@example.com',
      password: hashedPassword,
      prenom: 'Test',
      nom: 'User',
      role: 'ETUDIANT', // correspond à ton enum Prisma
    },
  })

  console.log('✅ Utilisateur test créé !')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })