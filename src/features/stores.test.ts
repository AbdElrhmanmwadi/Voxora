import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearTokens, setStoredUser } from '../core/auth/authStorage'
import * as filesApi from './files/api/filesApi'
import { useFilesStore } from './files/store/useFilesStore'
import { readNames, saveName } from './projects/projectNames'
import * as translationApi from './translation/api/translationApi'
import { useTranslationStore } from './translation/store/useTranslationStore'

beforeEach(() => clearTokens())

describe('documents', () => {
  it('finishes an upload in its own project after another one is opened', async () => {
    let uploaded = (_id: string) => {}
    vi.spyOn(filesApi, 'uploadFile').mockReturnValue(new Promise((resolve) => (uploaded = resolve)))
    vi.spyOn(filesApi, 'listFiles').mockResolvedValue([])
    const process = vi.spyOn(filesApi, 'processFiles').mockResolvedValue(7)
    const push = vi.spyOn(filesApi, 'pushIndex').mockResolvedValue(undefined as never)
    const store = useFilesStore.getState()

    await store.load('1')
    const running = store.upload('1', new File(['x'], 'a.txt'))
    await store.load('2')
    uploaded('id_a.txt')
    await running

    expect(process.mock.calls[0][0]).toBe('1')
    expect(push.mock.calls[0][0]).toBe('1')
    expect(useFilesStore.getState()).toMatchObject({ projectId: '2', job: { projectId: '1', stage: 'done', sections: 7 } })
  })

  it('ignores a list that arrives after another project was opened', async () => {
    let first = (_files: filesApi.ProjectFile[]) => {}
    vi.spyOn(filesApi, 'listFiles')
      .mockReturnValueOnce(new Promise((resolve) => (first = resolve)))
      .mockResolvedValueOnce([])
    const slow = useFilesStore.getState().load('1')
    await useFilesStore.getState().load('2')
    first([{ file_id: 'a.txt' } as filesApi.ProjectFile])
    await slow
    expect(useFilesStore.getState().files).toEqual([])
  })
})

it('keeps each translation in the project that asked for it', async () => {
  let created = (_job: translationApi.TranslationJob) => {}
  const job = { id: '5', status: 'pending' } as translationApi.TranslationJob
  vi.spyOn(translationApi, 'createTranslation').mockReturnValue(new Promise((resolve) => (created = resolve)))
  vi.spyOn(translationApi, 'getTranslation').mockResolvedValue(job)
  const store = useTranslationStore.getState()

  await store.open('1')
  const running = store.start('1', 'a.txt', 'en', 'ar')
  await store.open('2')
  created(job)
  await running
  expect(useTranslationStore.getState().job).toBeNull()

  await store.open('1')
  expect(useTranslationStore.getState().job).toEqual(job)
})

it('keeps project names separate for each account', () => {
  setStoredUser({ email: 'a@example.com' })
  saveName('1', 'Contracts')
  setStoredUser({ email: 'b@example.com' })
  expect(readNames()).toEqual({})
  setStoredUser({ email: 'a@example.com' })
  expect(readNames()).toEqual({ 1: 'Contracts' })
})
