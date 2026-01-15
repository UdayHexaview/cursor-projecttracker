export interface Project {
  id: string;
  name: string;
  archived_at: string | null;
  created_at: string;
}

export interface ArchiveResponse {
  id: string;
  archived_at: string;
}

export interface ErrorDetail {
  code: string;
  message: string;
}

export interface ApiError {
  error: ErrorDetail;
}
