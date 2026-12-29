import axiosClient from '../../../core/api/axiosClient'

export interface Project {
  id: string
  createdAt: string | null
}

interface ProjectPage {
  projects: { project_id: number; created_at?: string | null }[]
  total_pages?: number
}

export async function listProjects(): Promise<Project[]> {
  const projects: Project[] = []
  for (let page = 1, pages = 1; page <= pages; page += 1) {
    const { data } = await axiosClient.get<ProjectPage>('/api/v1/projects', { params: { page, page_size: 100 } })
    pages = data.total_pages ?? 1
    projects.push(...data.projects.map((p) => ({ id: String(p.project_id), createdAt: p.created_at ?? null })))
  }
  return projects
}

export async function createProject(): Promise<string> {
  const { data } = await axiosClient.post<{ project_id: number }>('/api/v1/projects')
  return String(data.project_id)
}

export async function deleteProject(id: string): Promise<void> {
  await axiosClient.delete(`/api/v1/data/delete_all/${id}`)
}
