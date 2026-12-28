import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-6 text-center sm:flex-row sm:justify-between sm:px-6 sm:text-left">
        <Brand />
        <p className="max-w-md text-xs text-muted">
          Built as an interview assignment for Adwizr. Results are estimates, not a loan offer. Please use sample data only.
        </p>
      </div>
    </footer>
  );
}
