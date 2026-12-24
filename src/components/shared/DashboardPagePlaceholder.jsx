export default function DashboardPagePlaceholder({ title }) {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-muted-foreground">This is the {title} page.</p>
    </div>
  );
}
