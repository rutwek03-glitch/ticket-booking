import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AuthProvider } from '../context/AuthContext';
import Can from './Can';

const renderAs = (role) => {
  if (role) {
    localStorage.setItem(
      'auth_user',
      JSON.stringify({ id: 1, name: 'Test', email: 't@test.com', role })
    );
  }
  return render(
    <AuthProvider>
      <Can permission="create_event" fallback={<p>No access</p>}>
        <button>Create listing</button>
      </Can>
    </AuthProvider>
  );
};

describe('<Can>', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('shows its children when the role has the permission', () => {
    renderAs('organizer');
    expect(screen.queryByText('Create listing')).not.toBeNull();
    expect(screen.queryByText('No access')).toBeNull();
  });

  it('shows the fallback when the role lacks the permission', () => {
    renderAs('customer');
    expect(screen.queryByText('Create listing')).toBeNull();
    expect(screen.queryByText('No access')).not.toBeNull();
  });

  it('shows the fallback when nobody is logged in', () => {
    renderAs(null);
    expect(screen.queryByText('No access')).not.toBeNull();
  });
});