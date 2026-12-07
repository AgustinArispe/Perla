import type { ReactNode } from 'react';
import './document-register.css';
export function DocumentHeader({
  code,
  title,
  area,
  children,
}: {
  code: string;
  title: string;
  area: string;
  children?: ReactNode;
}) {
  return (
    <header className="register-title">
      <span className="register-code" aria-hidden="true">
        {code}
      </span>
      <div>
        <small>{area}</small>
        <h1>{title}</h1>
      </div>
      <div className="register-actions">{children}</div>
    </header>
  );
}
