export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-900 motion-reduce:animate-none" />
      <span className="sr-only">Loading page</span>
    </div>
  );
}
