import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from '../api';
import AdminUsers from './AdminUsers';

vi.mock('../api', () => ({
    apiRequest: vi.fn()
}));

afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

describe('AdminUsers', () => {
    it('creates an administrator and displays the saved account', async () => {
        apiRequest
            .mockResolvedValueOnce({ users: [] })
            .mockResolvedValueOnce({
                user: {
                    id: 'admin-1',
                    name: 'Taylor Admin',
                    email: 'taylor@example.com',
                    role: 'admin'
                }
            });

        render(<AdminUsers />);

        expect(await screen.findByText('No administrator accounts were found.')).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Taylor Admin' } });
        fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'Taylor@Example.com' } });
        fireEvent.change(screen.getByLabelText('Age'), { target: { value: '32' } });
        fireEvent.change(screen.getByLabelText('Mobile'), { target: { value: '+1 555 123 4567' } });
        fireEvent.change(screen.getByLabelText('Address'), { target: { value: 'New York' } });
        fireEvent.change(screen.getByLabelText(/Temporary password/), { target: { value: 'SecureAdmin2026' } });
        fireEvent.click(screen.getByRole('button', { name: 'Create administrator' }));

        expect(await screen.findByText('Administrator account created for taylor@example.com.')).toBeInTheDocument();
        expect(screen.getByText('Taylor Admin')).toBeInTheDocument();
        expect(apiRequest).toHaveBeenNthCalledWith(2, '/auth/admin/users', {
            method: 'POST',
            body: {
                name: 'Taylor Admin',
                age: 32,
                address: 'New York',
                mobile: '+1 555 123 4567',
                email: 'taylor@example.com',
                password: 'SecureAdmin2026'
            }
        });
    });
});
