import { get } from './httpClient';

export const getProjects = async (page: number, limit: number): Promise<ProjectResponse> => {
  const response = await get<ProjectResponse>(`/api/projects?page=${page}&limit=${limit}`);
  return response;
};

export const getTask = async (id: string): Promise<TaskResponse> => {
  const response = await get<TaskResponse>(`/api/tasks/${id}`);
  return response;
};