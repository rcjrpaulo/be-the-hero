import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';

describe('Entry point', () => {
    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('should mount the app (logon page) on #root', async () => {
        window.history.pushState({}, '', '/');
        document.body.innerHTML = '<div id="root"></div>';

        vi.resetModules();
        await import('../src/index.jsx');

        expect(await screen.findByRole('heading', { name: 'Faça seu logon' })).toBeTruthy();
        expect(document.getElementById('root').contains(screen.getByPlaceholderText('Sua ID'))).toBe(true);
    });
});
