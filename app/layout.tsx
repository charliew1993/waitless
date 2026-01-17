import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WaitLess - Compare NHS Wait Times",
  description: "Compare NHS providers for outpatient waits, quality ratings, and self-pay prices",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-gray-50">
        {children}
      </body>
    </html>
  );
}
