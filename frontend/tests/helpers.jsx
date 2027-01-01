import { expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

function CurrentPath() {
  const location = useLocation();

  return <div data-testid="current-path">{location.pathname}</div>;
}

// Renders the page on its own route; any other route only shows the current path,
// so the test can see where the page navigated to.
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
