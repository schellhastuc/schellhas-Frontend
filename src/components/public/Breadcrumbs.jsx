import { Fragment } from 'react';
import { Link } from 'react-router-dom';

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Migas de pan" className="mb-3 text-sm text-ink/80">
      {items.map((item, i) => (
        <Fragment key={item.label}>
          {i > 0 && ' / '}
          {item.to ? (
            <Link to={item.to} className="text-brand underline underline-offset-2">
              {item.label}
            </Link>
          ) : (
            <span>{item.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
