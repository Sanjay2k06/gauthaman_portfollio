import { StaggeredMenu, type StaggeredMenuItem } from "@/components/ui/staggered-menu";

const MENU_ITEMS: StaggeredMenuItem[] = [
  { label: "Home", to: "/" },
  { label: "About Me", to: "/about" },
  { label: "Skills", to: "/skills" },
  { label: "Achievements", to: "/achievements" },
  { label: "Certificates", to: "/certificates" },
  { label: "Projects", to: "/projects" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  return <StaggeredMenu items={MENU_ITEMS} />;
}
