import { useState, useCallback } from 'react';
import { projectService } from '../api/projects';
import type { ApiError } from '../types/project';

export const useArchiveProject = () => {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<ApiError | null>(null);

    const archive = useCallback(async (projectId: string) => {
        setLoading(true);
        setError(null);
        try {
            const result = await projectService.archiveProject(projectId);
            return result;
        } catch (err) {
            const apiErr = err as ApiError;
            setError(apiErr);
            throw apiErr;
        } finally {
            setLoading(false);
        }
    }, []);

    return { archive, loading, error };
};
