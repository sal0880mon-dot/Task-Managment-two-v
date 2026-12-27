import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useStore = create<any>()(
  persist(
    (set) => {
      return {
        workspace: '',
        project: '',
        name: '',
        board: false,
        setWorkspace: (workspace: any) => {
          set({ workspace: workspace, project: '' })
        },
        setProject: (project: any) => {
          set({ project: project })
        },
        setName: (name: any) => {
          set({ name: name })
        },
        setBoard: (board: any) => {
          set({ board: board })
        },
      }
    },
    { name: 'tasks-store' }
  )
)