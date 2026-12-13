import type { ReactNode } from "react";

export function StudioShell({
  left,
  center,
  right,
}: {
  left?: ReactNode;
  center: ReactNode;
  right: ReactNode;
}) {
  return (
    <div className="mx-auto grid w-full max-w-[1600px] flex-1 gap-3 p-3 md:grid-cols-[240px_minmax(0,1fr)_320px] md:items-start md:p-4">
      {left ? (
        <aside className="hidden md:sticky md:top-[72px] md:block">{left}</aside>
      ) : null}
      <section className="min-w-0">{center}</section>
      <aside className="md:sticky md:top-[72px]">{right}</aside>
    </div>
  );
}
