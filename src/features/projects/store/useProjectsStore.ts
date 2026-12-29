import { create } from 'zustand'
import { errorMessage } from '../../../core/api/errors'
import { onSignOut } from '../../../core/auth/authStorage'
import * as api from '../api/projectsApi'
import { readNames, saveName } from '../projectNames'

interface ProjectsState {
  projects: api.Project[]
  names: Record<string, string>
  loading: boolean
  loaded: boolean
  error: string | null
  load: () => Promise<void>
  /** Returns the new project's id. */
  create: () => Promise<string>
  remove: (id: string) => Promise<void>
  rename: (id: string, name: string) => void
}

const empty = { projects: [], names: {}, loading: false, loaded: false, error: null }

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  ...empty,
  names: readNames(),
  load: async () => {
    set({ loading: true, error: null, names: readNames() })
    try {
      set({ projects: await api.listProjects(), loaded: true })
    } catch (error) {
      set({ error: errorMessage(error) })
    } finally {
      set({ loading: false })
    }
  },
  create: api.createProject,
  remove: async (id) => {
    await api.deleteProject(id)
    set({ projects: get().projects.filter((project) => project.id !== id), names: saveName(id, '') })
  },
  rename: (id, name) => set({ names: saveName(id, name) })
}))

onSignOut(() => useProjectsStore.setState(empty))
