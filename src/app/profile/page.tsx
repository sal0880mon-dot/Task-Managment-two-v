'use client'

import { useData } from '@/api'
import Form from '@/components/Form'
import Loading from '@/components/Loading'
import { logout } from '@/loguot'
import { useStore } from '@/store'

const Page = () => {
  const { data, error, reload } = useData('/auth/me')
  const { setName } = useStore()

  const save = (user: any) => {
    setName(user.display_name)
    reload()
  }

  if (!data) {
    return <Loading error={error} />
  }

  return (
    <div className="flex justify-center pt-10">
      <div className="box">
        <div className="avatar mx-auto border-black bg-black text-white">{data.display_name.slice(0, 1)}</div>
        <h1 className="mt-3 text-2xl font-bold">{data.display_name}</h1>
        <p className="text-neutral-500">{data.email}</p>
        <Form
          url="/auth/me"
          method="patch"
          button="Save name"
          onDone={save}
          fields={[{ name: 'display_name', placeholder: 'New name' }]}
        />
        <button onClick={logout} className="w-full cursor-pointer rounded-lg border border-black py-2 text-sm hover:bg-black hover:text-white">
          Log out
        </button>
      </div>
    </div>
  )
}

export default Page