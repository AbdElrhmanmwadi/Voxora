import React from 'react'
import { useI18n } from '../../../core/i18n'
import Badge from '../../../core/ui/Badge'
import { displayName, type ProjectFile } from '../api/filesApi'

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

type Props = { files: ProjectFile[]; action?: (file: ProjectFile) => React.ReactNode }

export default function FileList({ files, action }: Props) {
  const { t } = useI18n()
  return (
    <ul className="divide-y rounded-md border">
      {files.map((file) => (
        <li key={file.file_id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <div className="min-w-0 flex-1 basis-40">
            <p className="flex flex-wrap items-center gap-2">
              <bdi className="min-w-0 break-words font-medium">{displayName(file.file_id)}</bdi>
              <Badge tone={file.processed ? 'success' : 'warning'}>{t(file.processed ? 'files.readyBadge' : 'files.notReady')}</Badge>
            </p>
            <p className="text-xs leading-5 text-muted-foreground">
              <bdi>{fileSize(file.file_size)}</bdi>
              {file.processed && ` · ${t('files.sections', { count: file.chunk_count ?? 0 })}`}
            </p>
          </div>
          {action?.(file)}
        </li>
      ))}
    </ul>
  )
}
