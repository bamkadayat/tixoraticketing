type EmptyStateProps = {
  title: string;
  description?: string;
  action?: React.ReactNode;
  /* h3 inside a section that has its own h2 heading (R-A11Y-1). */
  headingLevel?: "h2" | "h3";
};

/* For lists with nothing in them yet, e.g. "No upcoming tickets yet" with a link to Explore (R-A11Y-9). */
export function EmptyState({ title, description, action, headingLevel: Heading = "h2" }: EmptyStateProps) {
  return (
    <div className="rounded-card border border-gray-200 bg-white px-6 py-12 text-center">
      <Heading className="font-heading text-xl font-bold">{title}</Heading>
      {description === undefined ? null : <p className="mx-auto mt-2 max-w-md text-muted">{description}</p>}
      {action === undefined ? null : <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
