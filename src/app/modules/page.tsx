'use client'

import { useState } from 'react'
import { api, errorText, useData } from '@/api'
import Form from '@/components/Form'
import ListIssues from '@/components/ListIssues'
import Loading from '@/components/Loading'
import Modal from '@/components/Modal'
import { useStore } from '@/store'

const Page = () => {
  const { workspace, project } = useStore()
  const base = '/workspaces/' + workspace + '/projects/' + project
  const url = base + '/modules'
  const { data, error, reload } = useData(url)
  const [open, setOpen] = useState<any>(null)
  const [isNew, setIsNew] = useState(false)
  const [edit, setEdit] = useState<any>(null)

  const statusOptions = [
    { value: 'backlog', text: 'backlog' },
    { value: 'in_progress', text: 'in progress' },
    { value: 'paused', text: 'paused' },
    { value: 'completed', text: 'completed' },
    { value: 'cancelled', text: 'cancelled' },
  ]

  const done = () => {
    setIsNew(false)
    setEdit(null)
    reload()
  }

  const changeStatus = async (id: any, status: any) => {
    try {
      await api.patch(url + '/' + id, { status })
      reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const deleteModule = async (id: any) => {
    try {
      await api.delete(url + '/' + id)
      reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const getFields = (item: any) => {
    return [
      { name: 'name', placeholder: 'Name', value: item.name },
      { name: 'description', placeholder: 'Description', type: 'textarea', value: item.description },
      { name: 'status', options: statusOptions, value: item.status || 'backlog' },
    ]
  }

  if (!data) {
    return <Loading error={error} />
  }

  return (
    <div className="page">
      <h1 className="title">Modules</h1>
      <button
        onClick={() => {
          setIsNew(true)
        }}
        className="btn my-3"
      >
        New module
      </button>

      <div className="grid gap-3 sm:grid-cols-2">
        {data.map((item: any) => {
          return (
            <div key={item.id} className="card flex flex-col gap-2">
              <p className="text-lg font-medium">{item.name}</p>
              <p className="text-sm text-neutral-500">{item.description}</p>
              <select
                value={item.status}
                onChange={(event) => {
                  changeStatus(item.id, event.target.value)
                }}
                className="input"
              >
                {statusOptions.map((option) => {
                  return <option key={option.value} value={option.value}>{option.text}</option>
                })}
              </select>
              <span className="flex gap-3 text-sm">
                <button
                  onClick={() => {
                    setOpen(item)
                  }}
                  className="link"
                >
                  Work items
                </button>
                <button
                  onClick={() => {
                    setEdit(item)
                  }}
                  className="link"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    deleteModule(item.id)
                  }}
                  className="link"
                >
                  Delete
                </button>
              </span>
            </div>
          )
        })}
      </div>

      {open && (
        <Modal
          title={open.name}
          onClose={() => {
            setOpen(null)
          }}
        >
          <ListIssues key={open.id} base={base} name="modules" item={open} />
        </Modal>
      )}

      {isNew && (
        <Modal
          title="New module"
          onClose={() => {
            setIsNew(false)
          }}
        >
          <Form url={url} onDone={done} fields={getFields({})} />
        </Modal>
      )}

      {edit && (
        <Modal
          title="Edit module"
          onClose={() => {
            setEdit(null)
          }}
        >
          <Form url={url + '/' + edit.id} method="patch" button="Save" onDone={done} fields={getFields(edit)} />
        </Modal>
      )}
    </div>
  )
}

export default Page