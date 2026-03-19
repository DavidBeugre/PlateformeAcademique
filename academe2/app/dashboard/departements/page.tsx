import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { DepartementsClient } from '@/components/pages/DepartementsClient'

export default async function DepartementsPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!['ADMIN', 'CHEF_DEPARTEMENT'].includes(role)) redirect('/dashboard')
  return <DepartementsClient role={role} />
}
