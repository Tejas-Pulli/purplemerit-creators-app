import { useEffect, useState } from 'react';
import { creatorsStorage } from './storage/creatorsStorage';

/**
 * Phase 1 Foundation Shell (pre-flow bootstrap for Figma 01 Registration & Login + Bookings flows).
 * Verifies localStorage seeding and design token loading before wiring Phase 2 auth screens (3a-3e).
 */
export function App() {
  const [users, setUsers] = useState([]);

  // Seed and load initial creator records on mount.
  useEffect(() => {
    setUsers(creatorsStorage.getUsers());
  }, []);

  return (
    <main style={{ padding: '2rem', maxWidth: 720, margin: '0 auto' }}>
      <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Creators.app — Phase 1 Foundation</h1>
      <p style={{ color: 'var(--text-secondary)' }}>
        React.js scaffold, Cursor rules, design tokens, and normalized localStorage repository ready.
      </p>
      <div
        style={{
          marginTop: '1rem',
          padding: '1rem',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-subtle)',
        }}
      >
        <strong>Seeded creator accounts:</strong> {users.length} (
        {users.map((u) => `@${u.username}`).join(', ')})
      </div>
    </main>
  );
}

export default App;