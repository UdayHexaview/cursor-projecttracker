import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ArchiveModal } from '../ArchiveModal';

describe('ArchiveModal Component', () => {
    const defaultProps = {
        isOpen: true,
        onClose: vi.fn(),
        onConfirm: vi.fn(),
        projectName: 'Test Project',
        isArchiving: false,
    };

    it('renders correctly when open', () => {
        render(<ArchiveModal {...defaultProps} />);
        expect(screen.getByText(/Are you sure you want to archive/i)).toBeInTheDocument();
        expect(screen.getByText(/"Test Project"/i)).toBeInTheDocument();
    });

    it('calls onClose when Cancel is clicked', () => {
        render(<ArchiveModal {...defaultProps} />);
        fireEvent.click(screen.getByText(/Cancel/i));
        expect(defaultProps.onClose).toHaveBeenCalled();
    });

    it('calls onConfirm when Archive Project is clicked', () => {
        render(<ArchiveModal {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: /Archive Project/i }));
        expect(defaultProps.onConfirm).toHaveBeenCalled();
    });

    it('disables buttons when isArchiving is true', () => {
        render(<ArchiveModal {...defaultProps} isArchiving={true} />);
        expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
        expect(screen.getByText(/Cancel/i)).toBeDisabled();
    });

    it('does not render when isOpen is false', () => {
        render(<ArchiveModal {...defaultProps} isOpen={false} />);
        expect(screen.queryByText(/Archive Project/i)).not.toBeInTheDocument();
    });
});
