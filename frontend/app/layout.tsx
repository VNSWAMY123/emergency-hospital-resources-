import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Sidebar } from "./components/Sidebar";
import { DisasterModeToggle } from "./components/DisasterModeToggle";
import { Toaster } from "sonner";
const outfit = Outfit({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Emergency Response System — Bengaluru | India",
  description: "Intelligent Emergency Response & Hospital Resource Optimization for Bengaluru, Karnataka using Advanced DAA Algorithms",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={outfit.className}>
        <Toaster richColors position="top-right" theme="dark" />
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <div className="hidden md:flex md:flex-shrink-0">
            <Sidebar />
          </div>
          
          {/* Main Content Area */}
          <div className="flex flex-col flex-1 w-0 overflow-hidden">
            {/* Header */}
            <header className="glass-sm z-10 border-b border-slate-700/50 flex-shrink-0">
              <div className="px-6 flex items-center justify-between h-16">
                <h2 className="text-lg font-medium text-slate-200">
                  🇮🇳 Bengaluru Emergency Operations Center
                </h2>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 mr-4 text-sm text-green-400">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                    <span>System Online</span>
                  </div>
                  <DisasterModeToggle />
                </div>
              </div>
            </header>
            
            {/* Scrollable Main Content */}
            <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none p-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
