import type { Metadata } from "next";
import { Nav } from "./components/nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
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
