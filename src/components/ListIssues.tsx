'use client'

import { api, errorText, useData } from '@/api'

const ListIssues = ({ base, name, item }: any) => {
  const filter = name.slice(0, -1)
  const all = useData(base + '/issues?limit=100')
  const added = useData(base + '/issues?limit=100&' + filter + '=' + item.id)

  let allList = []

  if (all.data) {
    allList = all.data.data
  }

  let addedList: any[] = []

  if (added.data) {
    addedList = added.data.data
  }

  const freeList = allList.filter((issue: any) => {
    return !addedList.some((other: any) => other.id === issue.id)
  })

  const completed = addedList.filter((issue: any) => {
    return issue.completed_at
  })

  const addIssue = async (id: any) => {
    try {
      if (name === 'labels') {
        await api.post(base + '/issues/' + id + '/labels', { label_id: item.id })
      } else {
        await api.post(base + '/' + name + '/' + item.id + '/issues', { issue_ids: [id] })
      }

      added.reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const removeIssue = async (id: any) => {
    try {
      if (name === 'labels') {
        await api.delete(base + '/issues/' + id + '/labels/' + item.id)
      } else {
        await api.delete(base + '/' + name + '/' + item.id + '/issues/' + id)
      }

      added.reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  return (
    <div>
      <p className="text-sm text-neutral-500">
        Completed: {completed.length} of {addedList.length}
      </p>
      <select
        value=""
        onChange={(event) => {
          addIssue(event.target.value)
        }}
        className="input my-2 w-full"
      >
        <option value="">Add work item</option>
        {freeList.map((issue: any) => {
          return <option key={issue.id} value={issue.id}>#{issue.sequence_id} {issue.title}</option>
        })}
      </select>
      {addedList.map((issue: any) => {
        return (
          <div key={issue.id} className="row text-sm">
            <span>#{issue.sequence_id} {issue.title}</span>
            <button
              onClick={() => {
                removeIssue(issue.id)
              }}
              className="link"
            >
              Remove
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default ListIssues