import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import ErrorBoundary from './ErrorBoundary';

describe('ErrorBoundary', () => {
    it('shows a recoverable error screen', () => {
        const Broken = () => {
            throw new Error('test failure');
        };
        render(
            <ErrorBoundary>
                <Broken />
            </ErrorBoundary>
        );
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    });
});
