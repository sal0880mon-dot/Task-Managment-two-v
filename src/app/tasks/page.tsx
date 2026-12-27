'use client'

import { useState } from 'react'
import { api, errorText, useData } from '@/api'
import Form from '@/components/Form'
import IssueLabels from '@/components/IssueLabels'
import IssuePanel from '@/components/IssuePanel'
import Loading from '@/components/Loading'
import Modal from '@/components/Modal'
import { useStore } from '@/store'

const Page = () => {
  const { workspace, project, board, setBoard } = useStore()
  const url = '/workspaces/' + workspace + '/projects/' + project
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<any>(null)
  const [isNew, setIsNew] = useState(false)
  const states = useData(url + '/states')
  const issues = useData(url + '/issues?limit=100')
  const labels = useData(url + '/labels')

  const update = async (id: any, values: any) => {
    try {
      await api.patch(url + '/issues/' + id, values)
      issues.reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const done = () => {
    setSelected(null)
    setIsNew(false)
    issues.reload()
  }

  if (!states.data || !issues.data) {
    return <Loading error={states.error || issues.error} />
  }

  const allIssues = issues.data.data

  const foundIssues = allIssues.filter((issue: any) => {
    return issue.title.toLowerCase().includes(search.toLowerCase())
  })

  const urgentIssues = allIssues.filter((issue: any) => {
    return issue.priority === 'urgent' || issue.priority === 'high'
  })

  const completedIssues = allIssues.filter((issue: any) => {
    return issue.completed_at
  })

  const stats = [
    { text: 'All items', count: allIssues.length },
    { text: 'High and urgent', count: urgentIssues.length },
    { text: 'Completed', count: completedIssues.length },
  ]

  const stateOptions = states.data.map((state: any) => {
    return { value: state.id, text: state.name }
  })

  const priorityOptions = [
    { value: 'none', text: 'none' },
    { value: 'low', text: 'low' },
    { value: 'medium', text: 'medium' },
    { value: 'high', text: 'high' },
    { value: 'urgent', text: 'urgent' },
  ]

  const stateStyle = 'cursor-pointer appearance-none rounded-full border border-black bg-black px-3 py-1 text-center text-xs text-white transition hover:bg-neutral-700'
  const priorityStyle = 'cursor-pointer appearance-none rounded-full border border-black bg-white px-3 py-1 text-center text-xs transition hover:bg-neutral-100'

  let buttonText = 'Board view'
  let columnsStyle = 'flex flex-col gap-6'
  let columnStyle = ''
  let cardStyle = 'row'

  if (board) {
    buttonText = 'List view'
    columnsStyle = 'flex items-stretch gap-4 overflow-x-auto pb-3'
    columnStyle = 'min-h-72 w-64 shrink-0 rounded-lg bg-neutral-50 p-2'
    cardStyle = 'card mt-2 flex flex-col gap-3'
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="title mr-auto">Work items</h1>
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
          }}
          placeholder="Search"
          className="input"
        />
        <button
          onClick={() => {
            setBoard(!board)
          }}
          className="btn"
        >
          {buttonText}
        </button>
        <button
          onClick={() => {
            setIsNew(true)
          }}
          className="btn"
        >
          Add work item
        </button>
      </div>

      <div className="my-4 grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          return (
            <div key={stat.text} className="card">
              <p className="text-3xl font-bold">{stat.count}</p>
              <p className="text-sm text-neutral-500">{stat.text}</p>
            </div>
          )
        })}
      </div>

      <div className={columnsStyle}>
        {states.data.map((state: any) => {
          const items = foundIssues.filter((issue: any) => {
            return issue.state_id === state.id
          })

          return (
            <section
              key={state.id}
              onDragOver={(event) => {
                event.preventDefault()
              }}
              onDrop={(event) => {
                update(event.dataTransfer.getData('id'), { state_id: state.id })
              }}
              className={columnStyle}
            >
              <h2 className="rounded-md bg-neutral-100 px-3 py-2 text-sm font-medium">
                {state.name} ({items.length})
              </h2>
              {items.map((issue: any) => {
                return (
                  <div
                    key={issue.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData('id', issue.id)
                    }}
                    className={cardStyle}
                  >
                    <button
                      onClick={() => {
                        setSelected(issue)
                      }}
                      className="cursor-pointer text-left text-sm font-medium"
                    >
                      #{issue.sequence_id} {issue.title}
                    </button>
                    <IssueLabels issue={issue} labels={labels.data} />
                    <div className="flex gap-2">
                      <select
                        value={issue.state_id}
                        onChange={(event) => {
                          update(issue.id, { state_id: event.target.value })
                        }}
                        className={stateStyle}
                      >
                        {stateOptions.map((option: any) => {
                          return <option key={option.value} value={option.value}>{option.text}</option>
                        })}
                      </select>
                      <select
                        value={issue.priority}
                        onChange={(event) => {
                          update(issue.id, { priority: event.target.value })
                        }}
                        className={priorityStyle}
                      >
                        {priorityOptions.map((option) => {
                          return <option key={option.value} value={option.value}>{option.text}</option>
                        })}
                      </select>
                    </div>
                  </div>
                )
              })}
            </section>
          )
        })}
      </div>

      {isNew && (
        <Modal
          title="New work item"
          onClose={() => {
            setIsNew(false)
          }}
        >
          <Form
            url={url + '/issues'}
            onDone={done}
            fields={[
              { name: 'title', placeholder: 'Title' },
              { name: 'description', placeholder: 'Description', type: 'textarea' },
              { name: 'state_id', options: stateOptions, value: states.data[0].id },
              { name: 'priority', options: priorityOptions, value: 'none' },
            ]}
          />
        </Modal>
      )}

      {selected && (
        <IssuePanel
          key={selected.id}
          url={url + '/issues/' + selected.id}
          issue={selected}
          onClose={() => {
            setSelected(null)
          }}
          onChange={done}
          onReload={issues.reload}
          onOpen={setSelected}
        />
      )}
    </div>
  )
}

export default Page