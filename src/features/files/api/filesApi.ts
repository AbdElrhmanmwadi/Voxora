import axiosClient from '../../../core/api/axiosClient'
import { ApiClientError } from '../../../core/api/errors'

export interface ProjectFile {
  /** The stored name, e.g. `x1y2z3_report.pdf`. Every endpoint expects this. */
  file_id: string
  file_size: number
  chunk_count?: number
  /** Split into passages, so it can be made searchable. */
  processed?: boolean
  file_created_at?: string | null
}

export interface ProcessOptions {
  /** Omit to prepare every file in the project. */
  fileId?: string
  chunkSize: number
  overlapSize: number
  /** Drops the whole project's passages first, not only this file's. */
  reset?: boolean
}

export const ACCEPTED_FILE_TYPES = ['pdf', 'docx', 'txt', 'md', 'csv', 'html']

export const fileExtension = (name: string) => name.split('.').pop()?.toLowerCase() ?? ''

/** The name the file had before the server put its random prefix on it. */
export const displayName = (fileId: string) => fileId.replace(/^[a-z0-9]{12}_(?=.)/, '')

export async function listFiles(projectId: string): Promise<ProjectFile[]> {
  const { data } = await axiosClient.get<{ files: ProjectFile[] }>(`/api/v1/data/files/${projectId}`)
  return data.files
}

export async function uploadFile(projectId: string, file: File, onProgress: (percent: number) => void) {
  // The size limit is the server's setting, so only the server checks it.
  if (!ACCEPTED_FILE_TYPES.includes(fileExtension(file.name))) throw new ApiClientError('errors.fileType')
  const form = new FormData()
  form.append('file', file)
  const { data } = await axiosClient.post<{ file_id: string }>(`/api/v1/data/upload/${projectId}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: ({ loaded, total }) => total && onProgress(Math.round((loaded / total) * 100))
  })
  return data.file_id
}

export async function processFiles(projectId: string, options: ProcessOptions): Promise<number> {
  const { data } = await axiosClient.post<{ inserted_chunks: number }>(`/api/v1/data/process/${projectId}`, {
    file_id: options.fileId ?? null,
    chunk_size: options.chunkSize,
    overlap_size: options.overlapSize,
    do_reset: options.reset ? 1 : 0
  })
  if (!data.inserted_chunks) throw new ApiClientError('errors.noText')
  return data.inserted_chunks
}

export async function pushIndex(projectId: string, reset = false): Promise<void> {
  await axiosClient.post(`/api/v1/nlp/index/push/${projectId}`, { do_reset: reset ? 1 : 0 })
}
