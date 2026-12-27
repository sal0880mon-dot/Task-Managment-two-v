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
        <h1 className="text-3xl font-bold">Create account</h1>
        <p className="text-neutral-500">It takes less than a minute</p>
        <Form
          url="/auth/register"
          button="Sign up"
          onDone={enter}
          fields={[
            { name: 'display_name', placeholder: 'Name' },
            { name: 'email', type: 'email', placeholder: 'Email' },
            { name: 'password', type: 'password', placeholder: 'Password', minLength: 8 },
          ]}
        />
        <Link href="/login" className="link text-sm">Already have an account? Log in</Link>
      </div>
    </div>
  )
}

export default Page