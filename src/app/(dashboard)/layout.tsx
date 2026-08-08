import Link from "next/link";
import { LayoutDashboard, Users, Receipt, Briefcase, Landmark, Box } from "lucide-react";
import AIAssistant from "@/components/AIAssistant";
import { AppProvider } from "@/contexts/AppContext";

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
  return (
    <AppProvider>
      <div className="flex h-screen bg-[var(--background)]">
        {/* Sidebar */}
        <aside className="w-64 bg-[var(--card)] border-r border-[var(--border)] flex flex-col">
          <div className="p-6">
            <h2 className="text-2xl font-bold text-[var(--primary)] tracking-tight">
              Diginoor AI
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] uppercase mt-1">Finance CRM</p>
          </div>
          <nav className="flex-1 px-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-[var(--foreground)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors"
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            ))}
          </nav>
          <div className="p-4 border-t border-[var(--border)]">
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
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
        
        <AIAssistant />
      </div>
    </AppProvider>
  );
}
