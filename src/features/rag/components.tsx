import { useState } from 'react'
import { useI18n } from '../../core/i18n'
import Icon from '../../core/ui/Icon'
import { displayName } from '../files/api/filesApi'
import type { Passage } from './api/ragApi'

const LONG_PASSAGE = 280

/** "services.pdf · Page 2", from whatever the document reader recorded. */
function useOrigin(metadata: Passage['metadata']) {
  const { t } = useI18n()
  const text = (key: string) => {
    const value = metadata?.[key]
    return typeof value === 'string' || typeof value === 'number' ? String(value) : undefined
  }
  const file = text('file_name') ?? text('source') ?? text('file_id')
  const label = text('page_label')
  // `page` counts from zero; `page_label` is the number printed in the reader.
  const page = label ?? (metadata?.page !== undefined ? String(Number(metadata.page) + 1) : undefined)
  return [file && displayName(file.split(/[\\/]/).pop() ?? file), page && t('ask.page', { page })].filter(Boolean).join(' · ')
}

export function PassageBox({ passage }: { passage: Passage }) {
  const [expanded, setExpanded] = useState(false)
  const { t } = useI18n()
  const origin = useOrigin(passage.metadata)
  const long = passage.text.length > LONG_PASSAGE
  return (
    <li className="rounded-md border bg-background p-3">
      {origin && <p className="mb-1 font-display text-xs font-semibold"><bdi>{origin}</bdi></p>}
      <p dir="auto" className="whitespace-pre-wrap break-words text-muted-foreground">
        {long && !expanded ? `${passage.text.slice(0, LONG_PASSAGE).trimEnd()}…` : passage.text}
      </p>
      {long && (
        <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="mt-1 min-h-11 font-medium text-primary-text underline underline-offset-4">
          {t(expanded ? 'common.showLess' : 'common.showMore')}
        </button>
      )}
    </li>
  )
}

export function Sources({ sources }: { sources: Passage[] }) {
  const { t } = useI18n()
  if (!sources.length) return null
  return (
    <details className="group mt-2">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium text-primary-text [&::-webkit-details-marker]:hidden">
        <Icon name="book" />
        {t('ask.sources', { count: sources.length })}
        <Icon name="chevronDown" className="transition group-open:rotate-180" />
      </summary>
      <ul className="mt-1 space-y-2">
        {sources.map((source, index) => <PassageBox key={index} passage={source} />)}
      </ul>
    </details>
  )
}
