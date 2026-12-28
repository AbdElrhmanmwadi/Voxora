import { useParams } from 'react-router-dom'
import { useProjectsStore } from '../../features/projects/store/useProjectsStore'
import { useI18n } from '../i18n'

/** The project in the address, with the name its owner gave it. */
export function useProject() {
  const { projectId = '' } = useParams()
  const name = useProjectsStore((state) => state.names[projectId])
  const { t } = useI18n()
  return { projectId, projectName: name ?? t('projects.number', { id: projectId }) }
}
