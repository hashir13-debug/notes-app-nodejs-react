import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';
import { AuthProvider } from '../context/AuthContext';
import { noteService } from '../services/noteService';

jest.mock('../services/noteService', () => ({
  noteService: {
    listNotes: jest.fn(),
    deleteNote: jest.fn(),
    exportNotes: jest.fn(),
    importNotes: jest.fn(),
  },
}));

describe('DashboardPage', () => {
  test('fetches and displays user notes with New Note button', async () => {
    noteService.listNotes.mockResolvedValue([
      {
        id: 1,
        title: 'Architecture Notes',
        content: '<p>Clean layered backend</p>',
        category: 'Engineering',
        isPinned: true,
        updatedAt: '2026-11-28T10:00:00Z',
      },
    ]);

    render(
      <AuthProvider>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Architecture Notes')).toBeInTheDocument();
    });
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /New Note/i })).toBeInTheDocument();
  });
});
