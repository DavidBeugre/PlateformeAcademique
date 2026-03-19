import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { MatieresClient } from '@/components/pages/MatieresClient'

export default async function MatieresPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!['ADMIN', 'CHEF_DEPARTEMENT', 'ENSEIGNANT'].includes(role)) redirect('/dashboard')
  return <MatieresClient role={role} />
}
