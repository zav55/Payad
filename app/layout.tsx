import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter/opsz.css";
import "@fontsource/noto-nastaliq-urdu/arabic-400.css";
import "@fontsource/noto-nastaliq-urdu/arabic-600.css";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { PayadProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";
import { THEME_SCRIPT } from "@/lib/theme-script";

export const metadata: Metadata = {
  title: "Payad",
  description: "Pay + yaad. Payad remembers your payments, reminds you, and keeps your history across every bank. Payad never sends money.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Payad" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  // theme-color is set by THEME_SCRIPT so it matches the theme picked in Settings.
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <AuthProvider>
          <PayadProvider>
            <AppShell>{children}</AppShell>
          </PayadProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
