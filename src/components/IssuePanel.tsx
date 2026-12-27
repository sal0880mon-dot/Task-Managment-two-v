'use client'

import { useState } from 'react'
import { api, errorText, useData } from '@/api'
import Form from './Form'

const IssuePanel = ({ url, issue, onClose, onChange, onReload, onOpen }: any) => {
  const comments = useData(url + '/comments')
  const issuesUrl = url.split('/issues/')[0] + '/issues'
  const subtasks = useData(issuesUrl + '?limit=100&parent_id=' + issue.id)
  const [title, setTitle] = useState(issue.title)
  const [description, setDescription] = useState(issue.description || '')
  const [subtitle, setSubtitle] = useState('')

  let commentList = []

  if (comments.data) {
    commentList = comments.data
  }

  let subtaskList = []

  if (subtasks.data) {
    subtaskList = subtasks.data.data
  }

  const saveIssue = async (event: any) => {
    event.preventDefault()

    try {
      await api.patch(url, { title: title, description: description })
      onChange()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const deleteIssue = async () => {
    try {
      await api.delete(url)
      onChange()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const addSubtask = async (event: any) => {
    event.preventDefault()

    try {
      await api.post(issuesUrl, { title: subtitle, state_id: issue.state_id, parent_id: issue.id })
      setSubtitle('')
      subtasks.reload()
      onReload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const getHistory = (id: any) => {
    return JSON.parse(localStorage.getItem('history-' + id) || '[]')
  }

  const editComment = async (item: any) => {
    const body = prompt('Edit comment', item.body)

    if (!body || body === item.body) {
      return
    }

    try {
      await api.patch(url + '/comments/' + item.id, { body: body })
      const history = getHistory(item.id)
      history.push({ text: item.body, date: new Date().toLocaleString() })
      localStorage.setItem('history-' + item.id, JSON.stringify(history))
      comments.reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  const deleteComment = async (id: any) => {
    try {
      await api.delete(url + '/comments/' + id)
      localStorage.removeItem('history-' + id)
      comments.reload()
    } catch (error) {
      alert(errorText(error))
    }
  }

  return (
    <div className="panel">
      <button onClick={onClose} className="link self-end text-sm">Close</button>
      <form onSubmit={saveIssue} className="flex flex-col gap-2">
        <input
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
          }}
          required
          className="input"
        />
        <textarea
          value={description}
          onChange={(event) => {
            setDescription(event.target.value)
          }}
          rows={6}
          placeholder="Description"
          className="input"
        />
        <button className="btn">Save changes</button>
      </form>
      <button onClick={deleteIssue} className="link self-start text-sm">Delete work item</button>

      <h2 className="font-medium">Subtasks</h2>
      {subtaskList.map((item: any) => {
        return (
          <button
            key={item.id}
            onClick={() => {
              onOpen(item)
            }}
            className="row cursor-pointer text-left text-sm"
          >
            #{item.sequence_id} {item.title}
          </button>
        )
      })}
      <form onSubmit={addSubtask} className="flex gap-2">
        <input
          value={subtitle}
          onChange={(event) => {
            setSubtitle(event.target.value)
          }}
          required
          placeholder="New subtask"
          className="input flex-1"
        />
        <button className="btn">Add</button>
      </form>

      <h2 className="font-medium">Comments</h2>
      {commentList.map((item: any) => {
        return (
          <div key={item.id} className="rounded-md bg-neutral-50 p-3 text-sm">
            <p className="font-medium">{item.author.display_name}</p>
            <p>{item.body}</p>
            {getHistory(item.id).map((old: any, index: any) => {
              return (
                <p key={index} className="text-xs text-neutral-500">
                  Before {old.date}: {old.text}
                </p>
              )
            })}
            <button
              onClick={() => {
                editComment(item)
              }}
              className="link mr-3 text-xs"
            >
              Edit
            </button>
            <button
              onClick={() => {
                deleteComment(item.id)
              }}
              className="link text-xs"
            >
              Delete
            </button>
          </div>
        )
      })}
      <Form
        url={url + '/comments'}
        onDone={comments.reload}
        button="Comment"
        fields={[{ name: 'body', placeholder: 'Write a comment' }]}
      />
    </div>
  )
}

export default IssuePanel