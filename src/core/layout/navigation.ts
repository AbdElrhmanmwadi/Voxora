import { VOICE_ENABLED } from '../config/features'
import type { IconName } from '../ui/Icon'

/** Project sections, in the order the mobile app has them. */
export const SECTIONS: { path: string; label: string; hint: string; icon: IconName }[] = [
  { path: 'chat', label: 'nav.chat', hint: 'chat.emptyHint', icon: 'chat' },
  { path: 'files', label: 'nav.files', hint: 'overview.files', icon: 'folder' },
  { path: 'ask', label: 'nav.ask', hint: 'ask.askHint', icon: 'search' },
  ...(VOICE_ENABLED ? [{ path: 'voice', label: 'nav.voice', hint: 'voice.hint', icon: 'mic' as const }] : []),
  { path: 'translate', label: 'nav.translate', hint: 'translate.hint', icon: 'translate' }
]
