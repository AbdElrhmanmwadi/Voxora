import axiosClient from '../../../core/api/axiosClient'

export interface Passage {
  text: string
  score?: number
  metadata?: Record<string, unknown> | null
}

export const MAX_SOURCES = 50

export async function searchPassages(projectId: string, text: string, limit: number): Promise<Passage[]> {
  const { data } = await axiosClient.post<{
    search_result: { text: string; score: number; meta_data: Record<string, unknown> }[]
  }>(`/api/v1/nlp/index/search/${projectId}`, { text, limit })
  return data.search_result.map(({ text, score, meta_data }) => ({ text, score, metadata: meta_data }))
}

export async function askQuestion(projectId: string, text: string, limit: number): Promise<string> {
  const { data } = await axiosClient.post<{ answer: string }>(`/api/v1/nlp/index/answer/${projectId}`, { text, limit })
  return data.answer
}
