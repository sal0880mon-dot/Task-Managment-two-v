'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { api, errorText } from '@/api'

const getSchema = (fields: any) => {
  const shape: any = {}

  for (const field of fields) {
    let rule: any = z.string()

    if (!field.options && field.type !== 'textarea') {
      rule = z.string().min(1, field.placeholder + ' is required')
    }

    if (field.type === 'email') {
      rule = z.email('Enter a correct email')
    }

    if (field.minLength) {
      rule = z.string().min(field.minLength, field.placeholder + ': at least ' + field.minLength + ' characters')
    }

    if (field.pattern) {
      rule = z.string().regex(new RegExp('^(?:' + field.pattern + ')$'), field.placeholder + ': wrong format')
    }

    shape[field.name] = rule
  }

  return z.object(shape)
}

const getValues = (fields: any) => {
  const values: any = {}

  for (const field of fields) {
    values[field.name] = field.value || ''

    if (field.type === 'color' && !field.value) {
      values[field.name] = '#000000'
    }
  }

  return values
}

const Form = ({ url, fields, button = 'Create', method = 'post', onDone }: any) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(getSchema(fields)),
    values: getValues(fields),
  })

  const submit = async (data: any) => {
    for (const field of fields) {
      if (field.type === 'date') {
        data[field.name] = new Date(data[field.name]).toISOString()
      }
    }

    try {
      const response = await api({ url, method, data })
      reset()
      onDone(response.data)
    } catch (error) {
      alert(errorText(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="my-2 flex flex-wrap items-start gap-2">
      {fields.map((field: any) => {
        if (field.type === 'textarea') {
          return (
            <textarea key={field.name} {...register(field.name)} placeholder={field.placeholder} rows={4} className="input" />
          )
        }

        if (field.options) {
          return (
            <select key={field.name} {...register(field.name)} className="input">
              {field.options.map((option: any) => {
                return <option key={option.value} value={option.value}>{option.text}</option>
              })}
            </select>
          )
        }

        return (
          <input key={field.name} type={field.type} {...register(field.name)} placeholder={field.placeholder} className="input" />
        )
      })}
      <button className="btn">{button}</button>
      {fields.map((field: any) => {
        if (!errors[field.name]) {
          return null
        }

        return (
          <p key={field.name} className="w-full text-sm text-red-600">
            {String(errors[field.name]?.message)}
          </p>
        )
      })}
    </form>
  )
}

export default Form