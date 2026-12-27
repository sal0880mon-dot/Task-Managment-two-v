'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useStore } from '@/store'
import UserButtons from './UserButtons'

const Shell = ({ children }: any) => {
  const path = usePathname()
  const { workspace, project } = useStore()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
  }, [])

  if (!ready) {
    return null
  }
  
  if (path === '/login' || path === '/register') {
    return children
  }

  let projects = '/'
  let members = '/'
  let tasks = '/'
  let cycles = '/'
  let modules = '/'
  let labels = '/'

  if (workspace) {
    projects = '/projects'
    members = '/members'
    tasks = '/projects'
    cycles = '/projects'
    modules = '/projects'
    labels = '/projects'
  }

  if (project) {
    tasks = '/tasks'
    cycles = '/cycles'
    modules = '/modules'
    labels = '/labels'
  }

  const links = [
    { text: 'Workspaces', page: '/', href: '/' },
    { text: 'Projects', page: '/projects', href: projects },
    { text: 'Members', page: '/members', href: members },
    { text: 'Work items', page: '/tasks', href: tasks },
    { text: 'Cycles', page: '/cycles', href: cycles },
    { text: 'Modules', page: '/modules', href: modules },
    { text: 'Labels', page: '/labels', href: labels },
  ]

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex flex-col gap-1 border-r border-neutral-200 bg-white p-3 md:w-56">
        <p className="mb-4 px-3 py-2 text-2xl font-bold">Tasks</p>
        {links.map((link) => {
          let style = 'nav'

          if (path === link.page) {
            style = 'nav bg-black text-white'
          }

          return (
            <Link key={link.text} href={link.href} className={style}>
              {link.text}
            </Link>
          )
        })}
      </aside>
      <main className="min-w-0 flex-1 p-6 pb-24">{children}</main>
      <UserButtons />
    </div>
  )
}

export default Shell