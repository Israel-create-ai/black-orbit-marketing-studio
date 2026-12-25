import { Link } from "@tanstack/react-router";

export function Logo({ to = "/" }: { to?: "/" | "/studio" | "/command" }) {
  return (
    <Link to={to} className="logo" aria-label="BLACK ØRBIT">
      <i className="logo-mark" aria-hidden="true" />
      BLACK ØRBIT
    </Link>
  );
}
