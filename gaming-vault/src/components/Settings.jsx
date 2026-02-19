import React, { useState } from 'react';

const Settings = () => {
  const [settings, setSettings] = useState({
    notifications: true,
    theme: 'dark',
    language: 'en'
  });

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  return (
    <div style={{ paddingTop: '100px' }}>
      <div className="container" style={{ padding: '2rem', maxWidth: '600px' }}>
        <h1 style={{ marginBottom: '2rem' }}>Settings</h1>

        <div style={{
          background: 'var(--bg-secondary)',
          borderRadius: '12px',
          border: '1px solid var(--glass-border)',
          padding: '2rem',
          display: 'grid',
          gap: '1.5rem'
        }}>
          {/* Notifications */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--glass-border)'
          }}>
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>Notifications</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Receive notifications about sales and new games
              </p>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={e => setSettings({ ...settings, notifications: e.target.checked })}
                style={{ cursor: 'pointer' }}
              />
            </label>
          </div>

          {/* Theme */}
          <div style={{
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--glass-border)'
          }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Theme</h3>
            </label>
            <select
              value={settings.theme}
              onChange={e => setSettings({ ...settings, theme: e.target.value })}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '6px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--glass-border)',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
            >
              <option value="dark">Dark (Current)</option>
              <option value="light">Light</option>
              <option value="auto">Auto</option>
            </select>
          </div>

          {/* Language */}
          <div style={{
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--glass-border)'
          }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Language</h3>
            </label>
            <select
              value={settings.language}
              onChange={e => setSettings({ ...settings, language: e.target.value })}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '6px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--glass-border)',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>

          {/* Password */}
          <div style={{
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--glass-border)'
          }}>
            <h3 style={{ marginBottom: '1rem' }}>Account Security</h3>
            <button
              style={{
                padding: '0.75rem 1.5rem',
                background: 'var(--accent-primary)',
                border: 'none',
                color: 'var(--bg-primary)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.target.style.transform = 'scale(1)'}
            >
              Change Password
            </button>
          </div>

          {/* Clear Cache */}
          <div style={{
            paddingBottom: '1rem'
          }}>
            <h3 style={{ marginBottom: '1rem' }}>Clear Data</h3>
            <button
              onClick={() => {
                if (window.confirm('Clear all cache and data?')) {
                  localStorage.clear();
                  alert('Cache cleared!');
                }
              }}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'rgba(255, 0, 0, 0.2)',
                border: '1px solid rgba(255, 0, 0, 0.5)',
                color: '#ff6b6b',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => {
                e.target.style.background = 'rgba(255, 0, 0, 0.3)';
              }}
              onMouseLeave={e => {
                e.target.style.background = 'rgba(255, 0, 0, 0.2)';
              }}
            >
              Clear Cache
            </button>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            style={{
              width: '100%',
              padding: '1rem',
              background: 'var(--gradient-main)',
              border: 'none',
              color: 'white',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1rem',
              transition: 'transform 0.2s',
              marginTop: '1rem'
            }}
            onMouseEnter={e => e.target.style.transform = 'scale(1.02)'}
            onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
