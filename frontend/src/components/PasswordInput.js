/**
 * components/PasswordInput.js
 * Reusable password field with:
 *   - Show/hide toggle button
 *   - Real-time password strength meter (6-bar visual)
 *   - Strength label: Weak / Fair / Strong / Very Strong
 *   - Hint text guiding users toward stronger passwords
 *
 * Props:
 *   name        — input name attribute
 *   value       — controlled value
 *   onChange    — change handler (receives native event)
 *   required    — whether the field is required
 *   placeholder — placeholder text
 */

import React, { useState } from 'react';

/* Score 0-6 based on password complexity */
function getStrength(pw) {
  if (!pw) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 2) return { score, label: 'Weak',        color: '#e74c3c' };
  if (score <= 4) return { score, label: 'Fair',        color: '#f39c12' };
  if (score === 5) return { score, label: 'Strong',     color: '#2ecc71' };
  return             { score, label: 'Very Strong',  color: '#27ae60' };
}

export default function PasswordInput({ name, value, onChange, required, placeholder }) {
  const [show, setShow] = useState(false);
  const s = getStrength(value);

  return (
    <div>
      {/* Input with toggle */}
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          style={{ paddingRight: '2.5rem' }}
        />
        <button
          type="button"
          onClick={() => setShow(v => !v)}
          title={show ? 'Hide password' : 'Show password'}
          style={{
            position: 'absolute', right: '0.6rem', top: '50%',
            transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '1rem', color: '#888', lineHeight: 1
          }}
        >
          {show ? '🙈' : '👁'}
        </button>
      </div>

      {/* Strength bars — only shown when user has typed something */}
      {value && (
        <>
          <div className="pw-strength-bars">
            {[1,2,3,4,5,6].map(i => (
              <div
                key={i}
                className="pw-bar"
                style={{ background: i <= s.score ? s.color : undefined }}
              />
            ))}
          </div>
          <div className="pw-label" style={{ color: s.color }}>{s.label}</div>
          {s.score < 5 && (
            <div className="pw-hint">
              Use 12+ characters, uppercase, lowercase, numbers &amp; symbols
            </div>
          )}
        </>
      )}
    </div>
  );
}
