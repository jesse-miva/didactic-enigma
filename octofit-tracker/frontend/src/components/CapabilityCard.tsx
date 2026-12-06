import type { ReactNode } from 'react';

type Props = { title: string; description: string; loading?: boolean; emptyText?: string; content?: ReactNode };
export function CapabilityCard({ title, description, loading, emptyText, content }: Props) {
  return <section className="card h-100"><div className="card-body"><h2 className="h4">{title}</h2><p>{description}</p>
    {loading ? <p role="status">Loading {title.toLowerCase()}...</p> : null}
    {emptyText ? <p>{emptyText}</p> : null}
    {content}
  </div></section>;
}
