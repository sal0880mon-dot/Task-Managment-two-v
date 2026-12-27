'use client'

import { useEffect, useState } from 'react'
import { api, errorText, useData } from '@/api'
import Form from '@/components/Form'
import Loading from '@/components/Loading'
import Modal from '@/components/Modal'
import { useStore } from '@/store'

const Page = () => {
  const { workspace } = useStore()
  const url = '/workspaces/' + workspace + '/members'
  const info = useData('/workspaces/' + workspace)
  const { data, error, reload } = useData(url)
  const [code, setCode] = useState('')
  const [isNew, setIsNew] = useState(false)
  const [works, setWorks] = useState<any>({})

  useEffect(() => {
    setWorks(JSON.parse(localStorage.getItem('works-' + workspace) || '{}'))
  }, [workspace])

  const changeWork = (id: any, field: any, value: any) => {
    const newWorks = { ...works }
    newWorks[id] = { ...newWorks[id], [field]: value }
    setWorks(newWorks)
    localStorage.setItem('works-' + workspace, JSON.stringify(newWorks))
  }

  const roleOptions = [
    { value: 'admin', text: 'admin' },
    { value: 'member', text: 'member' },
    { value: 'guest', text: 'guest' },
  ]

  const showCode = (invite: any) => {
    setCode(invite.token)
  }

  const closeModal = () => {
    setIsNew(false)
    setCode('')
  }

  const changeRole = async (id: any, role: any) => {
    try {
      await api.patch(url + '/' + id, { role: role })
      reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const removeMember = async (id: any) => {
    try {
      await api.delete(url + '/' + id)
      reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  if (!data || !info.data) {
    return <Loading error={error || info.error} />
  }

  const roles = ['owner', 'admin', 'member', 'guest']

  return (
    <div className="page">
      <h1 className="title">{info.data.name}: members</h1>

      <div className="my-4 grid grid-cols-4 gap-3">
        {roles.map((role) => {
          const people = data.filter((member: any) => {
            return member.role === role
          })

          return (
            <div key={role} className="card text-center">
              <p className="text-3xl font-bold">{people.length}</p>
              <p className="text-sm text-neutral-500">{role}</p>
            </div>
          )
        })}
      </div>

      <button
        onClick={() => {
          setIsNew(true)
        }}
        className="btn mb-4"
      >
        Invite member
      </button>

      <div className="grid gap-3 sm:grid-cols-2">
        {data.map((member: any) => {
          return (
            <div key={member.user_id} className="card flex flex-col items-center gap-2 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-black text-xl font-bold uppercase text-white">
                {member.user.display_name.slice(0, 1)}
              </div>
              <p className="font-medium">{member.user.display_name}</p>
              <p className="text-sm text-neutral-500">{member.user.email}</p>

              <input
                value={works[member.user_id]?.job || ''}
                onChange={(event) => {
                  changeWork(member.user_id, 'job', event.target.value)
                }}
                placeholder="Job title"
                className="input text-center"
              />
              <select
                value={works[member.user_id]?.status || 'Active'}
                onChange={(event) => {
                  changeWork(member.user_id, 'status', event.target.value)
                }}
                className="input"
              >
                <option>Active</option>
                <option>Busy</option>
                <option>Vacation</option>
              </select>

              {member.role === 'owner' && (
                <span className="rounded-full bg-black px-4 py-1 text-xs text-white">owner</span>
              )}

              {member.role !== 'owner' && (
                <div className="flex items-center gap-3">
                  <select
                    value={member.role}
                    onChange={(event) => {
                      changeRole(member.user_id, event.target.value)
                    }}
                    className="cursor-pointer appearance-none rounded-full border border-black bg-white px-4 py-1 text-center text-xs hover:bg-neutral-100"
                  >
                    {roleOptions.map((option) => {
                      return <option key={option.value} value={option.value}>{option.text}</option>
                    })}
                  </select>
                  <button
                    onClick={() => {
                      removeMember(member.user_id)
                    }}
                    className="link text-xs"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {isNew && (
        <Modal title="Invite member" onClose={closeModal}>
          <Form
            url={url + '/invite'}
            button="Invite"
            onDone={showCode}
            fields={[
              { name: 'email', type: 'email', placeholder: 'Email' },
              { name: 'role', options: roleOptions, value: 'member' },
            ]}
          />
          {code && <p className="empty break-all">Invite code: {code}</p>}
        </Modal>
      )}
    </div>
  )
}

export default Page