import React, { useState } from 'react';
import { useProjects } from '../hooks/useProjects';
import { useArchiveProject } from '../hooks/useArchiveProject';
import { Card, CardHeader, CardContent, CardFooter } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Spinner } from './ui/Spinner';
import { ArchiveModal } from './ArchiveModal';
import { Toast } from './ui/Toast';
import type { ToastType } from './ui/Toast';
import type { Project } from '../types/project';

export const ProjectList: React.FC = () => {
    const { projects, loading, error, refresh } = useProjects();
    const { archive, loading: isArchiving } = useArchiveProject();

    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

    const handleArchiveClick = (project: Project) => {
        setSelectedProject(project);
    };

    const handleConfirmArchive = async () => {
        if (!selectedProject) return;

        try {
            await archive(selectedProject.id);
            setToast({ message: `Project "${selectedProject.name}" archived successfully`, type: 'success' });
            setSelectedProject(null);
            refresh();
        } catch (err: any) {
            setToast({
                message: err?.error?.message || 'Failed to archive project',
                type: 'error'
            });
        }
    };

    if (loading && projects.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Spinner size="lg" />
                <p className="mt-4 text-gray-500">Loading projects...</p>
            </div>
        );
    }

    if (error) {
        return (
            <Card className="max-w-md mx-auto mt-10 p-6 border-red-200 bg-red-50">
                <div className="text-center">
                    <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Projects</h3>
                    <p className="text-red-600 mb-4">{error.error.message}</p>
                    <Button onClick={refresh}>Try Again</Button>
                </div>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">All Projects</h2>
                <Badge variant="neutral">{projects.length} Total</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                    <Card
                        key={project.id}
                        className={project.archived_at ? 'opacity-75 grayscale-[0.5]' : ''}
                    >
                        <CardHeader className="flex flex-row items-center justify-between">
                            <h3 className="font-semibold text-lg truncate" title={project.name}>
                                {project.name}
                            </h3>
                            {project.archived_at ? (
                                <Badge variant="warning">Archived</Badge>
                            ) : (
                                <Badge variant="success">Active</Badge>
                            )}
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                                <div className="flex justify-between">
                                    <span>Created:</span>
                                    <span className="text-gray-700 dark:text-gray-300">
                                        {new Date(project.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                                {project.archived_at && (
                                    <div className="flex justify-between">
                                        <span>Archived:</span>
                                        <span className="text-gray-700 dark:text-gray-300">
                                            {new Date(project.archived_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                        <CardFooter>
                            {!project.archived_at ? (
                                <Button
                                    variant="ghost"
                                    className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
                                    onClick={() => handleArchiveClick(project)}
                                >
                                    Archive
                                </Button>
                            ) : (
                                <p className="text-center text-xs text-gray-400 font-medium">
                                    Read-only Access
                                </p>
                            )}
                        </CardFooter>
                    </Card>
                ))}
            </div>

            <ArchiveModal
                isOpen={!!selectedProject}
                onClose={() => setSelectedProject(null)}
                onConfirm={handleConfirmArchive}
                projectName={selectedProject?.name || ''}
                isArchiving={isArchiving}
            />

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    );
};
