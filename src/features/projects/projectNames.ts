import { getStoredUser } from '../../core/auth/authStorage'

// The server knows projects by number only; the names people give them stay in
// this browser, separately for each account.
const key = () => `voxora-project-names:${getStoredUser()?.email ?? ''}`
// Written by earlier versions, shared by every account on the browser.
const LEGACY_KEY = 'rag_projects'

type Names = Record<string, string>

export function readNames(): Names {
  try {
    const own = localStorage.getItem(key())
    if (own) return JSON.parse(own) as Names
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? '[]') as { id?: string; name?: string }[]
    const names: Names = {}
    for (const { id, name } of legacy) if (id && name && name !== `Project ${id}`) names[id] = name
    return names
  } catch {
    return {}
  }
}

export function saveName(id: string, name: string): Names {
  const names = readNames()
  if (name.trim()) names[id] = name.trim()
  else delete names[id]
  try {
    localStorage.setItem(key(), JSON.stringify(names))
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    // Storage is full or blocked: the name lasts until the page closes.
  }
  return names
}
