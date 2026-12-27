'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { api } from '@/api'
import { logout } from '@/loguot'
import { useStore } from '@/store'

const UserButtons = () => {
  const { name, setName } = useStore()

  const loadName = async () => {
    try {
      const response = await api.get('/auth/me')
      setName(response.data.display_name)
    } catch {
      console.log('Could not load user')
    }
  }

  useEffect(() => {
    loadName()
  }, [])

  return (
    <div className="fixed bottom-10 left-0 flex w-56 items-center justify-center gap-4 ">
      <Link href="/profile" title="Profile" className="avatar shrink-0 leading-none">
        {name.slice(0, 1)}
      </Link>
      <button onClick={logout} title="Log out" className="avatar shrink-0 leading-none">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 4H4v16h5M16 8l4 4-4 4M20 12H9" />
        </svg>
      </button>
    </div>
  )
}

export default UserButtons