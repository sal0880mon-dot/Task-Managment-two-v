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
  const url = base + '/cycles'
  const { data, error, reload } = useData(url)
  const [open, setOpen] = useState<any>(null)
  const [isNew, setIsNew] = useState(false)
  const [edit, setEdit] = useState<any>(null)

  const done = () => {
    setIsNew(false)
    setEdit(null)
    reload()
  }

  const deleteCycle = async (id: any) => {
    try {
      await api.delete(url + '/' + id)
      reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const getDate = (date: any) => {
    if (date) {
      return date.slice(0, 10)
    }

    return ''
  }

  const getDays = (date: any) => {
    const time = new Date(date).getTime() - new Date().getTime()
    return Math.max(0, Math.ceil(time / 86400000))
  }

  const getFields = (item: any) => {
    return [
      { name: 'name', placeholder: 'Name', value: item.name },
      { name: 'start_date', type: 'date', placeholder: 'Start date', value: getDate(item.start_date) },
      { name: 'end_date', type: 'date', placeholder: 'End date', value: getDate(item.end_date) },
    ]
  }

  if (!data) {
    return <Loading error={error} />
  }

  const statuses = ['active', 'upcoming', 'completed']

  return (
    <div className="page">
      <h1 className="title">Cycles</h1>
      <button
        onClick={() => {
          setIsNew(true)
        }}
        className="btn my-3"
      >
        New cycle
      </button>

      {statuses.map((status) => {
        const cycles = data.filter((item: any) => {
          return item.status === status
        })

        return (
          <div key={status} className="mb-6">
            <h2 className="font-bold capitalize">{status} ({cycles.length})</h2>
            {cycles.map((item: any) => {
              return (
                <div key={item.id} className="row">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-neutral-500">
                      {getDate(item.start_date)} – {getDate(item.end_date)}
                    </p>
                    {status === 'active' && (
                      <p className="text-xs text-orange-500">Days left: {getDays(item.end_date)}</p>
                    )}
                  </div>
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
                        deleteCycle(item.id)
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
        )
      })}

      {open && (
        <Modal
          title={open.name}
          onClose={() => {
            setOpen(null)
          }}
        >
          <ListIssues key={open.id} base={base} name="cycles" item={open} />
        </Modal>
      )}

      {isNew && (
        <Modal
          title="New cycle"
          onClose={() => {
            setIsNew(false)
          }}
        >
          <p className="text-sm text-neutral-500">Name, start date, end date</p>
          <Form url={url} onDone={done} fields={getFields({})} />
        </Modal>
      )}

      {edit && (
        <Modal
          title="Edit cycle"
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