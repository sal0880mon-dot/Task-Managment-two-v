'use client'

import { useState } from 'react'
import { api, errorText, useData } from '@/api'
import { useStore } from '@/store'
import Form from './Form'
import ListIssues from './ListIssues'
import Loading from './Loading'
import Modal from './Modal'

const SimpleList = ({ name, title, color }: any) => {
  const { workspace, project } = useStore()
  const url = '/workspaces/' + workspace + '/projects/' + project + '/' + name
  const { data, error, reload } = useData(url)
  const [open, setOpen] = useState<any>(null)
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

  const deleteItem = async (id: any) => {
    try {
      await api.delete(url + '/' + id)
      reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const getFields = (item: any) => {
    let second: any = { name: 'description', placeholder: 'Description', type: 'textarea', value: item.description }

    if (color) {
      second = { name: 'color', type: 'color', value: item.color }
    }

    return [{ name: 'name', placeholder: 'Name', value: item.name }, second]
  }

  if (!data) {
    return <Loading error={error} />
  }

  return (
    <div className="page">
      <h1 className="title">{title}</h1>
      <button
        onClick={() => {
          setIsNew(true)
        }}
        className="btn my-3"
      >
        Add new
      </button>
      {data.map((item: any) => {
        return (
          <div key={item.id} className="row">
            <span style={{ color: item.color }}>{item.name}</span>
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
                  deleteItem(item.id)
                }}
                className="link"
              >
                Delete
              </button>
            </span>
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
          <ListIssues key={open.id} base={'/workspaces/' + workspace + '/projects/' + project} name={name} item={open} />
        </Modal>
      )}

      {isNew && (
        <Modal title="Create" onClose={close}>
          <Form url={url} onDone={done} fields={getFields({})} />
        </Modal>
      )}

      {edit && (
        <Modal title="Edit" onClose={close}>
          <Form url={url + '/' + edit.id} method="patch" button="Save" onDone={done} fields={getFields(edit)} />
        </Modal>
      )}
    </div>
  )
}

export default SimpleList