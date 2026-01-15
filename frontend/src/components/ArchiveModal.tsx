import React, { useEffect, useRef } from 'react';
import { Button } from './ui/Button';

interface ArchiveModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    projectName: string;
    isArchiving: boolean;
}

export const ArchiveModal: React.FC<ArchiveModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    projectName,
    isArchiving,
}) => {
    const modalRef = useRef<HTMLDivElement>(null);

    // Focus trap and Escape listener
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();

            if (e.key === 'Tab') {
                const focusableElements = modalRef.current?.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                if (!focusableElements) return;

                const firstElement = focusableElements[0] as HTMLElement;
                const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        lastElement.focus();
                        e.preventDefault();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        firstElement.focus();
                        e.preventDefault();
                    }
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        // Focus the modal content initially
        modalRef.current?.focus();

        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"
                onClick={!isArchiving ? onClose : undefined}
            />

            {/* Modal */}
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                tabIndex={-1}
                className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6 focus:outline-none"
            >
                <h2 id="modal-title" className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Archive Project
                </h2>

                <p className="text-gray-600 dark:text-gray-300 mb-6">
                    Are you sure you want to archive <span className="font-semibold text-gray-900 dark:text-white">"{projectName}"</span>?
                    <br /><br />
                    This action is irreversible via the UI and will hide the project from the active workspace.
                </p>

                <div className="flex justify-end space-x-3">
                    <Button
                        variant="secondary"
                        onClick={onClose}
                        disabled={isArchiving}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="danger"
                        onClick={onConfirm}
                        isLoading={isArchiving}
                    >
                        Archive Project
                    </Button>
                </div>
            </div>
        </div>
    );
};
