export function Forbidden({
  message = "You do not have access to this page.",
}: {
  message?: string;
}) {
  return (
    <div
      role="alert"
      className="mx-auto w-full max-w-xl space-y-2 px-4 py-20 text-center"
    >
      <h1 className="font-heading text-2xl font-bold tracking-tight">
        403 · Forbidden
      </h1>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
