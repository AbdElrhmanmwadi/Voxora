import { VOICE_ENABLED } from '../config/features'
import type { IconName } from '../ui/Icon'

/** Project sections, in the order the mobile app has them. */
export const SECTIONS: { path: string; label: string; icon: IconName }[] = [
  { path: 'chat', label: 'nav.chat', icon: 'chat' },
  { path: 'files', label: 'nav.files', icon: 'folder' },
  { path: 'ask', label: 'nav.ask', icon: 'search' },
  ...(VOICE_ENABLED ? [{ path: 'voice', label: 'nav.voice', icon: 'mic' as const }] : []),
  { path: 'translate', label: 'nav.translate', icon: 'translate' }
]
