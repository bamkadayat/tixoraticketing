type EmptyStateProps = { title: string; description?: string; action?: React.ReactNode };

/* For lists with nothing in them yet, e.g. "No upcoming tickets yet" with a link to Explore (R-A11Y-9). */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-card border border-gray-200 bg-white px-6 py-12 text-center">
      <h2 className="font-heading text-xl font-bold">{title}</h2>
      {description === undefined ? null : <p className="mx-auto mt-2 max-w-md text-muted">{description}</p>}
      {action === undefined ? null : <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
