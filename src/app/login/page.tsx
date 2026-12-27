'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { saveTokens } from '@/api'
import Form from '@/components/Form'

const Page = () => {
  const router = useRouter()

  const enter = (data: any) => {
    saveTokens(data)
    router.push('/')
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="box">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="text-neutral-500">Log in to your account</p>
        <Form
          url="/auth/login"
          button="Log in"
          onDone={enter}
          fields={[
            { name: 'email', type: 'email', placeholder: 'Email' },
            { name: 'password', type: 'password', placeholder: 'Password' },
          ]}
        />
        <Link href="/register" className="link text-sm">No account? Sign up</Link>
      </div>
    </div>
  )
}

export default Page