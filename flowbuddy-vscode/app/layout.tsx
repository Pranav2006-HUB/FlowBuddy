import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Flowbuddy — Your Voice. Your Business. Your Automation.",
  description: "A friendly AI voice assistant for everyday business workflows."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
