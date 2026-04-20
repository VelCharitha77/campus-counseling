export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="absolute left-4 top-0 z-[100] -translate-y-full rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-foreground)] shadow-md transition-transform focus:translate-y-4 focus:outline focus:ring-2 focus:ring-[var(--ring)]"
    >
      Skip to main content
    </a>
  );
}
