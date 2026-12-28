import { create } from 'zustand'
import { ApiClientError, errorMessage } from '../../../core/api/errors'
import { onSignOut } from '../../../core/auth/authStorage'
import * as api from '../api/translationApi'

const storageKey = (projectId: string) => `rag:translationJob:${projectId}`

function remember(projectId: string, jobId: string | null) {
  try {
    if (jobId) sessionStorage.setItem(storageKey(projectId), JSON.stringify({ jobId }))
    else sessionStorage.removeItem(storageKey(projectId))
  } catch {
    // Storage is blocked: the job lasts until the page closes.
  }
}

function recall(projectId: string): string | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey(projectId)) ?? 'null')
    return saved?.jobId ? String(saved.jobId) : null
  } catch {
    return null
  }
}

export const isActive = (job: api.TranslationJob | null) => job?.status === 'pending' || job?.status === 'processing'

interface TranslationState {
  projectId: string | null
  job: api.TranslationJob | null
  busy: boolean
  error: string | null
  /** Shows this project's last translation, and never another project's. */
  open: (projectId: string) => Promise<void>
  start: (projectId: string, fileId: string, source: string, target: string) => Promise<void>
  find: (projectId: string, jobId: string) => Promise<void>
  refresh: () => Promise<void>
  dismiss: () => void
}

const empty = { projectId: null, job: null, busy: false, error: null }

export const useTranslationStore = create<TranslationState>((set, get) => {
  async function run(projectId: string, work: () => Promise<api.TranslationJob>) {
    set({ projectId, busy: true, error: null })
    try {
      const job = await work()
      remember(projectId, job.id)
      if (get().projectId === projectId) set({ job })
    } catch (error) {
      if (get().projectId === projectId) set({ error: errorMessage(error) })
    } finally {
      if (get().projectId === projectId) set({ busy: false })
    }
  }

  return {
    ...empty,
    open: async (projectId) => {
      if (get().projectId === projectId) return
      set({ ...empty, projectId })
      const saved = recall(projectId)
      if (!saved) return
      try {
        const job = await api.getTranslation(saved)
        if (get().projectId === projectId && !get().job) set({ job })
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 404) remember(projectId, null)
      }
    },
    start: (projectId, fileId, source, target) =>
      run(projectId, () => api.createTranslation(projectId, fileId, source, target)),
    find: (projectId, jobId) => run(projectId, () => api.getTranslation(jobId)),
    refresh: async () => {
      const { job, projectId } = get()
      if (!job || !projectId) return
      try {
        const next = await api.getTranslation(job.id)
        if (get().job?.id === job.id) set({ job: next, error: null })
      } catch (error) {
        if (get().job?.id !== job.id) return
        set({ error: errorMessage(error) })
        // Gone for good: stop asking about it. Anything else may pass.
        if (error instanceof ApiClientError && error.status === 404) get().dismiss()
      }
    },
    dismiss: () => {
      const { projectId } = get()
      if (projectId) remember(projectId, null)
      set({ job: null })
    }
  }
})

onSignOut(() => useTranslationStore.setState(empty))
