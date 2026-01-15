import { get } from './httpClient';

export const getTasks = async (projectId: string): Promise<TaskResponse> => {
  const response = await get<TaskResponse>(`/api/tasks?projectId=${projectId}`);
  return response;
};

export const createTask = async (task: Task): Promise<TaskResponse> => {
  const response = await post<TaskResponse, Task>(`/api/tasks`, task);
  return response;
};