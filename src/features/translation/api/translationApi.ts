import axiosClient from '../../../core/api/axiosClient'
import { saveBlobResponse } from '../../../core/api/downloadBlob'
import { ApiClientError, knownMessage, messageFor } from '../../../core/api/errors'

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed'

export interface TranslationJob {
  id: string
  status: JobStatus
  /** Translation key saying why the job failed. */
  error?: string
}

export async function createTranslation(projectId: string, fileId: string, source: string, target: string) {
  const { data } = await axiosClient.post<{ job_id: number; status: JobStatus }>('/translate/file', {
    project_id: Number(projectId),
    file_id: fileId,
    source_lang: source,
    target_lang: target
  })
  return { id: String(data.job_id), status: data.status } satisfies TranslationJob
}

export async function getTranslation(id: string): Promise<TranslationJob> {
  const { data } = await axiosClient.get<{ job: { status: JobStatus; error_message?: string | null } }>(`/translate/status/${id}`)
  return { id, status: data.job.status, error: knownMessage(data.job.error_message ?? '') }
}

export async function downloadTranslation(id: string): Promise<void> {
  try {
    const response = await axiosClient.get<Blob>(`/translate/download/${id}`, { responseType: 'blob' })
    saveBlobResponse(response, `translation-${id}.docx`)
  } catch (error) {
    // The error body arrives as a Blob too, because of the response type.
    if (error instanceof ApiClientError && error.data instanceof Blob) {
      const body = await error.data.text().then(JSON.parse).catch(() => null)
      throw new ApiClientError(messageFor(error.status, body), error.status, body)
    }
    throw error
  }
}
