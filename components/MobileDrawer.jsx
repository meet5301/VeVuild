import { NAV_LINKS } from "@/data/navigation";

export default function MobileDrawer({ open, activeHref, onClose }) {
  return (
    <nav
      className={`mobile-drawer${open ? " open" : ""}`}
      id="mobile-drawer"
      aria-label="Mobile navigation"
      hidden={!open}
      onClick={(e) => {
        if (e.target.closest("a")) {
          onClose();
        }
      }}
    >
      {NAV_LINKS.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-current={activeHref === item.href ? "page" : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
