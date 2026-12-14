import type { ReactNode } from 'react';

type ChipTone = 'neutral' | 'info' | 'success' | 'warning' | 'error' | 'clay';

export function StatusChip({ tone = 'neutral', icon, children }: { tone?: ChipTone; icon?: string; children: ReactNode }) {
  return (
    <span className={`status-chip chip-${tone}`}>
      {icon ? <span className="material-symbols-outlined" aria-hidden="true" style={{ fontSize: 14 }}>{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}

type NoticeTone = 'info' | 'warning' | 'error' | 'success';
const noticeIcons: Record<NoticeTone, string> = { info: 'info', warning: 'warning', error: 'error', success: 'check_circle' };

export function Notice({ tone = 'info', title, children }: { tone?: NoticeTone; title: string; children?: ReactNode }) {
  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="material-symbols-outlined notice-icon" aria-hidden="true">{noticeIcons[tone]}</span>
      <div className="notice-body">
        <p className="notice-title">{title}</p>
        {children ? <div className="notice-text">{children}</div> : null}
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, summary, actions }: { eyebrow: string; title: string; summary: string; actions?: ReactNode }) {
  return (
    <header className="page-header">
      <div className="page-header-main">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-summary">{summary}</p>
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </header>
  );
}
