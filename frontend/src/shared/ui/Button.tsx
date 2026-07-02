import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
}

const styles: Record<string, React.CSSProperties> = {
  base: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
  },
  primary: { backgroundColor: '#4f46e5', color: '#fff' },
  secondary: { backgroundColor: '#e5e7eb', color: '#374151' },
  danger: { backgroundColor: '#ef4444', color: '#fff' },
  disabled: { opacity: 0.5, cursor: 'not-allowed' },
};

export function Button({
  children,
  variant = 'primary',
  disabled,
  style,
  ...rest
}: ButtonProps) {
  return (
    <button
      style={{
        ...styles.base,
        ...styles[variant],
        ...(disabled ? styles.disabled : {}),
        ...style,
      }}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
