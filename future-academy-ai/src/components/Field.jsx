import React from 'react';

export function Field({
  id,
  label = 'Email address',
  placeholder = 'yourname@example.com',
  type = 'text',
  multiline = false,
  value,
  onChange,
}) {
  const inputId = id || `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <div className="faai-field">
      <label className="faai-field-label" htmlFor={inputId}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={inputId}
          className="faai-field-textarea"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          rows={1}
        />
      ) : (
        <input
          id={inputId}
          className="faai-field-input"
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
        />
      )}
    </div>
  );
}
