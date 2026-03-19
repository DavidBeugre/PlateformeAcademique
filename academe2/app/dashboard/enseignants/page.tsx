import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { EnseignantsClient } from '@/components/pages/EnseignantsClient'

export default async function EnseignantsPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!['ADMIN', 'CHEF_DEPARTEMENT', 'ENSEIGNANT'].includes(role)) redirect('/dashboard')
  return <EnseignantsClient role={role} session={session} />
}
