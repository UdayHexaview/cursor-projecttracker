import { apiClient } from './client';
import type { Project, ArchiveResponse } from '../types/project';

export const projectService = {
    /**
     * List all projects (active and archived)
     */
    async listProjects(): Promise<Project[]> {
        return apiClient.get<Project[]>('/projects');
    },

    /**
     * Archive a project by ID (Idempotent)
     */
    async archiveProject(projectId: string): Promise<ArchiveResponse> {
        return apiClient.post<ArchiveResponse>(`/projects/${projectId}/archive`);
    },
};
