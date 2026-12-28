import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorMessage } from '../../../core/api/errors'
import { useI18n } from '../../../core/i18n'
import HeroLayout from '../../../core/layout/HeroLayout'
import Avatar from '../../../core/ui/Avatar'
import Banner from '../../../core/ui/Banner'
import Button from '../../../core/ui/Button'
import ConfirmDialog from '../../../core/ui/ConfirmDialog'
import Dialog from '../../../core/ui/Dialog'
import EmptyState from '../../../core/ui/EmptyState'
import FormField from '../../../core/ui/FormField'
import Icon from '../../../core/ui/Icon'
import IconButton from '../../../core/ui/IconButton'
import Input from '../../../core/ui/Input'
import Skeleton from '../../../core/ui/Skeleton'
import { toast } from '../../../core/ui/toast'
import { useProjectsStore } from '../store/useProjectsStore'

type Open = { kind: 'number' } | { kind: 'rename' | 'delete'; id: string } | null

export default function ProjectsPage() {
  const { projects, names, loading, loaded, error, load, create, remove, rename } = useProjectsStore()
  const [open, setOpen] = useState<Open>(null)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const close = () => setOpen(null)
  const nameOf = (id: string) => names[id] ?? t('projects.number', { id })

  useEffect(() => {
    void load()
  }, [load])

  async function handleCreate() {
    setCreating(true)
    setCreateError(null)
    try {
      navigate(`/projects/${await create()}`)
    } catch (cause) {
      setCreateError(errorMessage(cause))
      setCreating(false)
    }
  }

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <HeroLayout
      title={t('projects.headline')}
      actions={<IconButton icon="hash" label={t('projects.openByNumber')} onClick={() => setOpen({ kind: 'number' })} />}
      hero={
        <Button variant="accent" icon="plus" loading={creating} onClick={handleCreate} className="mt-6 w-full sm:w-auto sm:min-w-56">
          {t(creating ? 'projects.creating' : 'projects.new')}
        </Button>
      }
    >
      <h2 className="mb-2 text-xl font-semibold">{t('projects.title')}</h2>
      {createError && <Banner className="mb-3">{t(createError)}</Banner>}
      {error && (
        <Banner className="mb-3" action={<Button variant="ghost" onClick={load}>{t('common.retry')}</Button>}>{t(error)}</Banner>
      )}
      {loading && !loaded && (
        <div className="space-y-4 py-3">
          <span className="sr-only" role="status">{t('common.loading')}</span>
          {[0, 1, 2].map((row) => <Skeleton key={row} className="h-14" />)}
        </div>
      )}
      {loaded && projects.length === 0 && (
        <EmptyState icon="folder" title={t('projects.empty')} description={t('projects.emptyHint')} />
      )}
      <ul className="divide-y">
        {projects.map(({ id, createdAt }) => (
          <li key={id} className="relative flex items-center gap-1 py-3">
            {/* The link covers the row; the buttons sit above it. */}
            <Link to={`/projects/${id}`} className="flex min-w-0 flex-1 items-center gap-4 rounded-control after:absolute after:inset-0">
              <Avatar icon="folder" seed={Number(id)} />
              <span className="min-w-0">
                <span className="block truncate text-lg font-medium"><bdi>{nameOf(id)}</bdi></span>
                <span className="block text-muted-foreground">
                  {[names[id] && t('projects.number', { id }), createdAt && t('projects.created', { date: formatDate(createdAt) })].filter(Boolean).join(' · ')}
                </span>
              </span>
            </Link>
            <IconButton icon="pencil" label={t('projects.renameOf', { name: nameOf(id) })} onClick={() => setOpen({ kind: 'rename', id })} className="relative text-muted-foreground" />
            <IconButton icon="trash" label={t('projects.deleteOf', { name: nameOf(id) })} onClick={() => setOpen({ kind: 'delete', id })} className="relative text-muted-foreground" />
            <Icon name="chevronEnd" className="hidden text-muted-foreground sm:block" />
          </li>
        ))}
      </ul>

      {open?.kind === 'number' && (
        <OpenByNumber
          onClose={close}
          onOpen={(id, name) => {
            if (name) rename(id, name)
            navigate(`/projects/${id}`)
          }}
        />
      )}
      {open?.kind === 'rename' && (
        <Rename
          name={names[open.id] ?? ''}
          onClose={close}
          onSave={(name) => {
            rename(open.id, name)
            close()
          }}
        />
      )}
      {open?.kind === 'delete' && (
        <ConfirmDialog
          title={t('projects.deleteTitle', { name: nameOf(open.id) })}
          body={t('projects.deleteBody')}
          action={t('common.delete')}
          onConfirm={async () => {
            await remove(open.id)
            toast.success('projects.deleted')
          }}
          onClose={close}
        />
      )}
    </HeroLayout>
  )
}

const MAX_PROJECT_NUMBER = 2_147_483_647

function OpenByNumber({ onOpen, onClose }: { onOpen: (id: string, name: string) => void; onClose: () => void }) {
  const [number, setNumber] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const { t } = useI18n()

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = /^\d+$/.test(number.trim()) ? Number(number) : 0
    if (value < 1 || value > MAX_PROJECT_NUMBER) setError('projects.numberInvalid')
    else onOpen(String(value), name.trim())
  }

  return (
    <Dialog title={t('projects.openByNumber')} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label={t('projects.numberLabel')} error={error}>
          {(field) => <Input {...field} autoFocus inputMode="numeric" value={number} onChange={(e) => setNumber(e.target.value)} />}
        </FormField>
        <FormField label={t('projects.nameLabel')} hint={t('projects.nameHint')}>
          {(field) => <Input {...field} dir="auto" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />}
        </FormField>
        <Button type="submit" className="w-full">{t('projects.open')}</Button>
      </form>
    </Dialog>
  )
}

function Rename({ name, onSave, onClose }: { name: string; onSave: (name: string) => void; onClose: () => void }) {
  const [value, setValue] = useState(name)
  const { t } = useI18n()
  return (
    <Dialog title={t('projects.rename')} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          onSave(value)
        }}
      >
        <FormField label={t('projects.nameLabel')} hint={t('projects.nameHint')}>
          {(field) => <Input {...field} autoFocus dir="auto" maxLength={80} value={value} onChange={(e) => setValue(e.target.value)} />}
        </FormField>
        <Button type="submit" className="w-full">{t('common.save')}</Button>
      </form>
    </Dialog>
  )
}
