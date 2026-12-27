'use client'

import { useState } from 'react'
import { api, errorText, useData } from '@/api'
import Form from './Form'

const IssuePanel = ({ url, issue, onClose, onChange }: any) => {
  const comments = useData(url + '/comments')
  const [title, setTitle] = useState(issue.title)
  const [description, setDescription] = useState(issue.description || '')

  let commentList = []

  if (comments.data) {
    commentList = comments.data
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

  const deleteComment = async (id: any) => {
    try {
      await api.delete(url + '/comments/' + id)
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
      <h2 className="font-medium">Comments</h2>
      {commentList.map((item: any) => {
        return (
          <div key={item.id} className="rounded-md bg-neutral-50 p-3 text-sm">
            <p className="font-medium">{item.author.display_name}</p>
            <p>{item.body}</p>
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