import "./style.css";
import { profile } from "./content";
export const metadata = {
  title: profile.name + " | " + profile.role,
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
