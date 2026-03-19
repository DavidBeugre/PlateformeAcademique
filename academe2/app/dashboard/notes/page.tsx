import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { NotesClient } from '@/components/pages/NotesClient'

export default async function NotesPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  return <NotesClient role={role} />
}
