/* For the parent nav: while the menu is open on phones, drop the bottom corners and line so the panel
   joins it as one card. Kept out of nav-menu.tsx: a server component that imports a plain value from
   a "use client" file gets a client reference, not the string. */
export const openNavCard =
  "transition-[border-radius] duration-300 motion-reduce:transition-none max-sm:has-[[aria-expanded=true]]:rounded-b-none max-sm:has-[[aria-expanded=true]]:border-b-transparent";
