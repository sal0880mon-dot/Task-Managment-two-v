'use client'

import Link from 'next/link'
import { useState } from 'react'
import { api, errorText, useData } from '@/api'
import Form from '@/components/Form'
import Loading from '@/components/Loading'
import Modal from '@/components/Modal'
import { useStore } from '@/store'

const Page = () => {
  const { workspace, setProject } = useStore()
  const url = '/workspaces/' + workspace + '/projects'
  const { data, error, reload } = useData(url)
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

  const deleteProject = async () => {
    try {
      await api.delete(url + '/' + edit.id)
      setProject('')
      done()
    } catch (error) {
      alert(errorText(error))
    }
  }

  if (!data) {
    return <Loading error={error} />
  }

  return (
    <div className="page">
      <h1 className="title">Projects</h1>
      <button
        onClick={() => {
          setIsNew(true)
        }}
        className="btn my-4"
      >
        New project
      </button>
      <div className="grid gap-3 sm:grid-cols-2">
        {data.map((item: any) => {
          return (
            <div key={item.id} className="card">
              <span className="rounded bg-black px-2 py-1 text-xs text-white">{item.identifier}</span>
              <Link
                href="/tasks"
                onClick={() => {
                  setProject(item.id)
                }}
                className="mt-3 block text-lg font-medium"
              >
                {item.name}
              </Link>
              <p className="text-sm text-neutral-500">{item.description}</p>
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
        <Modal title="New project" onClose={close}>
          <Form
            url={url}
            onDone={done}
            fields={[
              { name: 'name', placeholder: 'Name' },
              { name: 'identifier', placeholder: 'Key (WEB)', pattern: '[A-Z0-9]{1,10}' },
              { name: 'description', placeholder: 'Description', type: 'textarea' },
            ]}
          />
        </Modal>
      )}

      {edit && (
        <Modal title="Edit project" onClose={close}>
          <Form
            url={url + '/' + edit.id}
            method="patch"
            button="Save"
            onDone={done}
            fields={[
              { name: 'name', placeholder: 'Name', value: edit.name },
              { name: 'description', placeholder: 'Description', type: 'textarea', value: edit.description },
            ]}
          />
          <button onClick={deleteProject} className="link text-sm">Delete project</button>
        </Modal>
      )}
    </div>
  )
}

export default Page