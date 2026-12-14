export const MOBILE_MENU_OPEN_EVENT = "portfolio:mobile-menu-open";

export function announceMobileMenuOpen(menu) {
  window.dispatchEvent(
    new CustomEvent(MOBILE_MENU_OPEN_EVENT, { detail: menu }),
  );
}
