import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.scss";
import { AuthProvider } from "../context/auth";
import { ContextProvider } from "../context/context";
import LayoutWithSidebar from "@/components//LayoutWithSidebar";
import MockServiceWorkerProvider from "@/components/MockServiceWorkerProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Twittor たぬきの森",
  description: "たぬきが暮らす森の中です。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={inter.className}>
        <ContextProvider>
          <MockServiceWorkerProvider>
            <AuthProvider>
              <LayoutWithSidebar>{children}</LayoutWithSidebar>
            </AuthProvider>
          </MockServiceWorkerProvider>
        </ContextProvider>
      </body>
    </html>
  );
}
