export function PagePlaceholder({ title, note }) {
  return (
    <div className="space-y-1">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-muted-foreground">
        {note || "This section is coming in a later step."}
      </p>
    </div>
  );
}
