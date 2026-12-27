'use client'

import { useState } from 'react'
import { api, errorText } from '@/api'

const Form = ({ url, fields, button = 'Create', method = 'post', onDone }: any) => {
  const [values, setValues] = useState<any>({})

  const getValue = (field: any) => {
    if (values[field.name] !== undefined) {
      return values[field.name]
    }

    if (field.value) {
      return field.value
    }

    if (field.type === 'color') {
      return '#000000'
    }

    return ''
  }

  const changeValue = (name: any, value: any) => {
    const newValues = { ...values }
    newValues[name] = value
    setValues(newValues)
  }

  const submit = async (event: any) => {
    event.preventDefault()

    const data: any = {}

    for (const field of fields) {
      data[field.name] = getValue(field)
    }

    try {
      const response = await api({ url: url, method: method, data: data })
      setValues({})
      onDone(response.data)
    } catch (error) {
      alert(errorText(error))
    }
  }

  return (
    <form onSubmit={submit} className="my-2 flex flex-wrap gap-2">
      {fields.map((field: any) => {
        const change = (event: any) => {
          changeValue(field.name, event.target.value)
        }

        if (field.type === 'textarea') {
          return (
            <textarea key={field.name} value={getValue(field)} onChange={change} placeholder={field.placeholder} rows={4} className="input" />
          )
        }

        if (field.options) {
          return (
            <select key={field.name} value={getValue(field)} onChange={change} className="input">
              {field.options.map((option: any) => {
                return <option key={option.value} value={option.value}>{option.text}</option>
              })}
            </select>
          )
        }

        return (
          <input
            key={field.name}
            type={field.type}
            placeholder={field.placeholder}
            pattern={field.pattern}
            minLength={field.minLength}
            value={getValue(field)}
            onChange={change}
            required
            className="input"
          />
        )
      })}
      <button className="btn">{button}</button>
    </form>
  )
}

export default Form