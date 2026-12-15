import type { Metadata } from "next";
import { Nav } from "./components/nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* Browser extensions add attributes to <body> before React loads; that is not a bug in the app. */}
      <body suppressHydrationWarning>
        <a className="skip" href="#main">
          Skip to the page
        </a>
        <div className="app">
          <Nav />
          {children}
        </div>
      </body>
    </html>
  );
}
