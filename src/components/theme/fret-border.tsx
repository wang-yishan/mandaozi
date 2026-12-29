/** Fret/key border inspired by Chinese window lattice (Ref motif). */
export function FretBorder({ className = "" }: { className?: string }) {
  return (
    <div
      className={`h-3 w-full ${className}`}
      aria-hidden="true"
      style={{
        backgroundColor: "var(--gold)",
        WebkitMaskImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='12'%3E%3Cpath d='M0 0h20v2H11v4h9v2H11v4H9V8H0V6h9V2H0z' fill='%23000'/%3E%3C/svg%3E\")",
        maskImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='12'%3E%3Cpath d='M0 0h20v2H11v4h9v2H11v4H9V8H0V6h9V2H0z' fill='%23000'/%3E%3C/svg%3E\")",
        WebkitMaskSize: "20px 12px",
        maskSize: "20px 12px",
      }}
    />
  );
}
