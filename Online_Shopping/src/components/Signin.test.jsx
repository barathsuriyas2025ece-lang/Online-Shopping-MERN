import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
    apiRequest: vi.fn(),
    login: vi.fn(),
    navigate: vi.fn()
}));

vi.mock('../api', () => ({ apiRequest: mocks.apiRequest }));
vi.mock('../auth/authContext', () => ({ useAuth: () => ({ login: mocks.login }) }));
vi.mock('react-router-dom', () => ({ useNavigate: () => mocks.navigate }));
vi.mock('@react-oauth/google', async () => {
    const { createElement } = await import('react');
    return {
        GoogleLogin: ({ onSuccess }) => createElement(
            'button',
            { type: 'button', onClick: () => onSuccess({ credential: 'verified-google-token' }) },
            'Continue with Google'
        )
    };
});

describe('Signin Google authentication', () => {
    let Signin;

    beforeEach(async () => {
        vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'google-client-id');
        mocks.apiRequest.mockReset();
        mocks.login.mockReset();
        mocks.navigate.mockReset();
        ({ default: Signin } = await import('./Signin'));
    });

    afterEach(() => {
        vi.resetModules();
        vi.unstubAllEnvs();
    });

    it('sends the Google credential to the backend and stores the returned session', async () => {
        const result = { token: 'session-token', user: { id: 'customer-1' } };
        mocks.apiRequest.mockResolvedValue(result);
        render(<Signin />);

        fireEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));

        await waitFor(() => {
            expect(mocks.apiRequest).toHaveBeenCalledWith('/auth/google', {
                method: 'POST',
                body: { credential: 'verified-google-token' }
            });
        });
        expect(mocks.login).toHaveBeenCalledWith(result);
        expect(mocks.navigate).toHaveBeenCalledWith('/welcome');
    });
});
