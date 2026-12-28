import { create } from 'zustand'
import { errorMessage } from '../../../core/api/errors'
import { onSignOut } from '../../../core/auth/authStorage'
import type { TranslationParams } from '../../../core/i18n'
import * as api from '../api/filesApi'

export type Stage = 'uploading' | 'processing' | 'indexing'

/** Adding or preparing documents. One runs at a time, whatever page is open. */
export interface FileJob {
  projectId: string
  /** Null when it covers every file in the project. */
  name: string | null
  stage: Stage | 'done'
  /** Upload progress, 0-100. */
  percent: number
  sections: number | null
  error: string | null
}

export interface LogEntry {
  id: number
  projectId: string
  key: string
  params?: TranslationParams
  at: number
}

interface FilesState {
  projectId: string | null
  files: api.ProjectFile[]
  loading: boolean
  error: string | null
  job: FileJob | null
  log: LogEntry[]
  load: (projectId: string) => Promise<void>
  upload: (projectId: string, file: File) => Promise<void>
  prepare: (projectId: string, options: api.ProcessOptions) => Promise<void>
  dismissJob: () => void
}

export const DEFAULT_CHUNK_SIZE = 500
export const DEFAULT_OVERLAP = 50

const empty = { projectId: null, files: [], loading: false, error: null, job: null, log: [] }

export const isRunning = (job: FileJob | null) => Boolean(job && job.stage !== 'done' && !job.error)

let loadCount = 0
let logCount = 0

export const useFilesStore = create<FilesState>((set, get) => {
  const log = (projectId: string, key: string, params?: TranslationParams) =>
    set({ log: [{ id: (logCount += 1), projectId, key, params, at: Date.now() }, ...get().log].slice(0, 50) })

  const update = (patch: Partial<FileJob>) => {
    const { job } = get()
    if (job) set({ job: { ...job, ...patch } })
  }

  async function run(job: Pick<FileJob, 'projectId' | 'name' | 'stage'>, work: () => Promise<void>) {
    if (isRunning(get().job)) return
    set({ job: { ...job, percent: 0, sections: null, error: null } })
    try {
      await work()
      update({ stage: 'done' })
      log(job.projectId, 'files.log.ready')
    } catch (error) {
      const message = errorMessage(error)
      update({ error: message })
      log(job.projectId, message)
    }
    // Also after a failure: the upload itself may have worked.
    if (get().projectId === job.projectId) await get().load(job.projectId)
  }

  async function prepareAndIndex(projectId: string, options: api.ProcessOptions) {
    update({ stage: 'processing' })
    const sections = await api.processFiles(projectId, options)
    log(projectId, 'files.log.prepared', { count: sections })
    update({ stage: 'indexing', sections })
    await api.pushIndex(projectId, options.reset)
  }

  return {
    ...empty,
    load: async (projectId) => {
      const request = (loadCount += 1)
      const switching = get().projectId !== projectId
      set({ projectId, loading: true, error: null, ...(switching ? { files: [] } : {}) })
      try {
        const files = await api.listFiles(projectId)
        if (request === loadCount) set({ files, loading: false })
      } catch (error) {
        if (request === loadCount) set({ error: errorMessage(error), loading: false })
      }
    },
    upload: (projectId, file) =>
      run({ projectId, name: file.name, stage: 'uploading' }, async () => {
        const fileId = await api.uploadFile(projectId, file, (percent) => update({ percent }))
        log(projectId, 'files.log.uploaded', { name: file.name })
        await prepareAndIndex(projectId, { fileId, chunkSize: DEFAULT_CHUNK_SIZE, overlapSize: DEFAULT_OVERLAP })
      }),
    prepare: (projectId, options) =>
      run(
        { projectId, name: options.fileId ? api.displayName(options.fileId) : null, stage: 'processing' },
        () => prepareAndIndex(projectId, options)
      ),
    dismissJob: () => set({ job: null })
  }
})

onSignOut(() => useFilesStore.setState(empty))
