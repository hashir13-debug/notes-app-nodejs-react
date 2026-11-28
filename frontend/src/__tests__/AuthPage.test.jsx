import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AuthPage from '../pages/AuthPage';
import { AuthProvider } from '../context/AuthContext';

jest.mock('../services/authService', () => ({
  authService: {
    login: jest.fn().mockResolvedValue({ token: 'tok', user: { id: 1, fullName: 'Hashir', email: 'h@test.com' } }),
    register: jest.fn().mockResolvedValue({ token: 'tok', user: { id: 1, fullName: 'Hashir', email: 'h@test.com' } }),
  },
}));

describe('AuthPage', () => {
  test('renders login form by default and toggles to sign up', () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <AuthPage />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('NoteVault')).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Full Name/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sign Up/i }));
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
  });
});
