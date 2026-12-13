"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error);

  return (
    <html lang="en">
      <body className="grid min-h-screen place-items-center bg-[#0b0d10] p-6 text-[#f5f5f2]">
        <div className="flex max-w-md flex-col items-center gap-4 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-[#c6f24e]">
            Fatal error
          </p>
          <h1 className="text-2xl font-bold">The app could not render.</h1>
          <p className="text-sm text-[#9aa3ae]">
            Reload the page. If it persists, the deployment may be broken.
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-md bg-[#c6f24e] px-4 py-2 text-sm font-semibold text-[#0b0d10]"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
