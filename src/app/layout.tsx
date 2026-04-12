import { Toaster } from "@/app/components/ui/sonner";
import { ThemeProvider } from "@/app/components/common/theme-provider";
import { geistMono, geistSans } from "@/styles/fonts";
import "@/styles/global.css";
import { PresenceOnline } from "./components/common/presence-online";
import { SessionProvider } from "next-auth/react";

import { Metadata } from "next";
import { Geist } from "next/font/google";
import { cn } from "@/libs/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    template: "%s | RegulaVoiceAgent",
    default: "RegulaVoiceAgent",
  },
  description: "The RegulaVoiceAgent app.",
  metadataBase: new URL("https://regula-voice-agent.com"),
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans", geist.variable)}
    >
      <body
        //className={`${inter.className} ${lusitana.className} antialiased h-screen overflow-hidden`}
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground `}
      >
        {/* SessionProvidor Parceque PresenceOnline utilise useSession */}
        <SessionProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <PresenceOnline />
            {children}
          </ThemeProvider>
        </SessionProvider>
        <Toaster />
      </body>
    </html>
  );
}
