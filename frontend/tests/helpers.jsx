import { expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

function CurrentPath() {
    const location = useLocation();

    return <div data-testid="current-path">{location.pathname}</div>;
}

// Monta a pagina na rota dela; qualquer outra rota mostra so o caminho atual,
// assim o teste consegue ver para onde a pagina navegou.
export function renderPage(page, path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path={path} element={page} />
                <Route path="*" element={<CurrentPath />} />
            </Routes>
        </MemoryRouter>
    );
}

export function fill(placeholder, value) {
    fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });
}

export async function expectNavigatedTo(path) {
    expect((await screen.findByTestId('current-path')).textContent).toBe(path);
}
