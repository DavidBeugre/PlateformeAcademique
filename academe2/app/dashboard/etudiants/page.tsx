import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { EtudiantsClient } from '@/components/pages/EtudiantsClient'

export default async function EtudiantsPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  return <EtudiantsClient role={role} session={session} />
}
