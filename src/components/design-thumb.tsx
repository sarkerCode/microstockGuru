import { thumbSvg } from "@/lib/design-preview";

/**
 * Renders the SVG generated from a recipe. The markup comes from our own
 * renderer (all text escaped), never from a user-supplied image.
 */
export function DesignThumb({
  recipe,
  label,
  className = "",
}: {
  recipe: unknown;
  label: string;
  className?: string;
}) {
  const svg = thumbSvg(recipe);

  if (!svg) {
    return (
      <div
        role="img"
        aria-label={`${label} (unreadable recipe)`}
        className={`grid place-items-center rounded-md border bg-muted text-[10px] text-muted-foreground ${className}`}
      >
        Invalid
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={label}
      className={`overflow-hidden rounded-md border bg-muted [&_svg]:h-full [&_svg]:w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
