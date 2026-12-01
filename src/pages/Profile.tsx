import { Navigate } from 'react-router'
import { Header } from '@/components/landing/Header'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuth } from '@/lib/auth'

export default function Profile() {
  const { user, loading, signOut } = useAuth()

  if (!loading && !user) {
    return <Navigate to="/sign-in" state={{ from: '/profile' }} replace />
  }

  return (
    <div className="min-h-svh bg-chestnut-tertiary">
      <Header />
      <main className="mx-auto max-w-page px-3 py-8 sm:px-6">
        <Card className="mx-auto w-full max-w-md">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>
              {user?.email ? `Signed in as ${user.email}.` : 'Your account.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button type="button" variant="outline" onClick={() => void signOut()}>
              Sign out
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
