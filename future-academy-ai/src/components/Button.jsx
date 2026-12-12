import React from 'react';

export function ButtonPrimary({
  label = 'Create account',
  size = 'default',
  fullWidth = false,
  variant = 'gradient',
  type = 'button',
  onClick,
}) {
  const classes = [
    'faai-btn',
    variant === 'solid' ? 'faai-btn--primary-solid' : 'faai-btn--primary',
    size === 'header' ? 'faai-btn--header' : '',
    size === 'lg' ? 'faai-btn--lg' : '',
    fullWidth ? 'faai-btn--full' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} onClick={onClick}>
      {label}
    </button>
  );
}

export function ButtonGhost({
  label = 'Explore programs',
  fullWidth = false,
  variant = 'gradient',
  bold = false,
  type = 'button',
  onClick,
}) {
  const classes = [
    'faai-btn',
    variant === 'flat' ? 'faai-btn--ghost-flat' : 'faai-btn--ghost',
    bold ? 'faai-btn--bold' : '',
    fullWidth ? 'faai-btn--full' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} onClick={onClick}>
      {label}
    </button>
  );
}

export function ButtonSocial({ iconSrc, label, onClick }) {
  return (
    <button type="button" className="faai-btn faai-btn--social" onClick={onClick}>
      <img src={iconSrc} alt="" width={18} height={18} />
      <span>{label}</span>
    </button>
  );
}
