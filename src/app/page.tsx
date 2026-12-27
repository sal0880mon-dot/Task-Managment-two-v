'use client'

import Link from 'next/link'
import { useState } from 'react'
import { api, errorText, useData } from '@/api'
import Form from '@/components/Form'
import Loading from '@/components/Loading'
import Modal from '@/components/Modal'
import { useStore } from '@/store'

const Page = () => {
  const { data, error, reload } = useData('/workspaces')
  const { setWorkspace, name } = useStore()
  const [code, setCode] = useState('')
  const [isNew, setIsNew] = useState(false)
  const [edit, setEdit] = useState<any>(null)

  const close = () => {
    setIsNew(false)
    setEdit(null)
  }

  const done = () => {
    close()
    reload()
  }

  const join = async (event: any) => {
    event.preventDefault()

    try {
      await api.post('/invites/' + code + '/accept')
      setCode('')
      reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  if (!data) {
    return <Loading error={error} />
  }

  return (
    <div className="page">
      <h1 className="text-3xl font-bold">Welcome, {name}!</h1>
      <p className="mb-6 text-neutral-500">Choose a workspace or create a new one</p>
      <h2 className="title">Your workspaces</h2>
      <div className="my-4 flex flex-wrap justify-between gap-2">
        <button
          onClick={() => {
            setIsNew(true)
          }}
          className="btn"
        >
          New workspace
        </button>
        <form onSubmit={join} className="flex gap-2">
          <input
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
            }}
            required
            placeholder="Invite code"
            className="input"
          />
          <button className="btn">Join</button>
        </form>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {data.map((item: any) => {
          return (
            <div key={item.id} className="card">
              <Link
                href="/projects"
                onClick={() => {
                  setWorkspace(item.slug)
                }}
                className="block text-lg font-medium"
              >
                {item.name}
              </Link>
              <button
                onClick={() => {
                  setEdit(item)
                }}
                className="link text-sm"
              >
                Edit
              </button>
            </div>
          )
        })}
      </div>

      {isNew && (
        <Modal title="New workspace" onClose={close}>
          <Form
            url="/workspaces"
            onDone={done}
            fields={[
              { name: 'name', placeholder: 'Name' },
              { name: 'slug', placeholder: 'URL name (a-z, 0-9, -)', pattern: '[a-z0-9\\-]{2,50}' },
            ]}
          />
        </Modal>
      )}

      {edit && (
        <Modal title="Edit workspace" onClose={close}>
          <Form
            url={'/workspaces/' + edit.slug}
            method="patch"
            button="Save"
            onDone={done}
            fields={[{ name: 'name', placeholder: 'Name', value: edit.name }]}
          />
        </Modal>
      )}
    </div>
  )
}

export default Page