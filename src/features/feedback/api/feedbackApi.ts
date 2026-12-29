import axiosClient from '../../../core/api/axiosClient'

export type FeedbackRating = 1 | -1

export interface Feedback {
  question: string
  answer: string
  rating: FeedbackRating
  /** The chat the answer came from, if any. */
  sessionId?: number | null
  comment?: string
}

export async function submitFeedback(projectId: string, feedback: Feedback): Promise<void> {
  await axiosClient.post(`/api/v1/feedback/${projectId}`, {
    question: feedback.question,
    answer: feedback.answer,
    rating: feedback.rating,
    session_id: feedback.sessionId ?? null,
    comment: feedback.comment || null
  })
}
