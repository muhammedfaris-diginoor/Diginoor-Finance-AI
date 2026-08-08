"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutDashboard, Users, Receipt, Briefcase, Landmark, Box, Menu, X } from "lucide-react";
import AIAssistant from "@/components/AIAssistant";
import { AppProvider } from "@/contexts/AppContext";
import { usePathname } from "next/navigation";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Expenses", href: "/expenses", icon: Receipt },
  { name: "Partners", href: "/partners", icon: Briefcase },
  { name: "Loans", href: "/loans", icon: Landmark },
  { name: "Services", href: "/services", icon: Box },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <AppProvider>
      <div className="flex h-screen bg-[var(--background)] overflow-hidden">
        
        {/* Mobile Top Bar */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-[var(--border)] bg-[var(--card)] z-40 fixed top-0 w-full">
          <h2 className="text-xl font-bold text-[var(--primary)] tracking-tight">
            Diginoor AI
          </h2>
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 text-[var(--foreground)] hover:bg-[var(--background)] rounded-md"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`
          fixed md:relative inset-y-0 left-0 z-50 w-64 bg-[var(--card)] border-r border-[var(--border)] flex flex-col
          transform transition-transform duration-200 ease-in-out
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}>
          <div className="p-6 flex justify-between items-center md:block">
            <div>
              <h2 className="text-2xl font-bold text-[var(--primary)] tracking-tight">
                Diginoor AI
              </h2>
              <p className="text-xs text-[var(--muted-foreground)] uppercase mt-1">Finance CRM</p>
            </div>
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden p-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive 
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)]" 
                      : "text-[var(--foreground)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-[var(--border)] mt-auto">
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="w-full text-left px-3 py-2 text-sm font-medium rounded-md text-[var(--muted-foreground)] hover:text-red-400 hover:bg-red-400/10 transition-colors"
              >
                Log out
              </button>
            </form>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto w-full pt-[73px] md:pt-0">
          {children}
        </main>
        
        <AIAssistant />
      </div>
    </AppProvider>
  );
}
