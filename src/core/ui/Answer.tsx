import { lazy, Suspense } from 'react'

// The Markdown reader is large and only answers need it.
const Markdown = lazy(() => import('react-markdown'))

export default function Answer({ text }: { text: string }) {
  return (
    <div dir="auto" className="answer break-words text-start">
      <Suspense fallback={<p className="whitespace-pre-wrap">{text}</p>}>
        <Markdown>{text}</Markdown>
      </Suspense>
    </div>
  )
}
