"use client";

import { useState } from "react";
import { Briefcase, Plus, Search, CheckCircle } from "lucide-react";
import Modal from "@/components/Modal";
import { useAppContext } from "@/contexts/AppContext";

export default function PartnersPage() {
  const { partners, setPartners } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPartner, setNewPartner] = useState({ name: "", totalOwed: "", totalPaid: "", remaining: "" });

  const [editingId, setEditingId] = useState<number | null>(null);

  const handleRecordPayout = (id: number) => {
    const amountStr = window.prompt("Enter payout amount (₹):");
    if (!amountStr) return;
    const amount = Number(amountStr);
    if (isNaN(amount) || amount <= 0) return;

    setPartners(partners.map(p => {
      if (p.id === id) {
        const currentPaid = Number(p.totalPaid);
        const totalOwed = Number(p.totalOwed);
        const newPaid = currentPaid + amount;
        const newRemaining = totalOwed - newPaid;
        return {
          ...p,
          totalPaid: newPaid.toString(),
          remaining: Math.max(0, newRemaining).toString()
        };
      }
      return p;
    }));
  };

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setPartners(partners.map(p => p.id === editingId ? {
        ...p,
        name: newPartner.name,
        totalOwed: newPartner.totalOwed,
        totalPaid: newPartner.totalPaid,
        remaining: (Number(newPartner.totalOwed) - Number(newPartner.totalPaid)).toString(),
      } : p));
    } else {
      setPartners([
        ...partners,
        {
          id: partners.length > 0 ? Math.max(...partners.map(p => p.id)) + 1 : 1,
          name: newPartner.name,
          totalOwed: newPartner.totalOwed,
          totalPaid: newPartner.totalPaid,
          remaining: (Number(newPartner.totalOwed) - Number(newPartner.totalPaid)).toString(),
        }
      ]);
    }
    setIsModalOpen(false);
    setEditingId(null);
    setNewPartner({ name: "", totalOwed: "", totalPaid: "", remaining: "" });
  };

  const totalPending = partners.reduce((sum, p) => sum + Number(p.remaining), 0);
  const totalPaidOut = partners.reduce((sum, p) => sum + Number(p.totalPaid), 0);

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] tracking-tight">Partners & Liabilities</h1>
          <p className="text-[var(--muted-foreground)] mt-1">Manage partner details and track payouts.</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setNewPartner({ name: "", totalOwed: "", totalPaid: "", remaining: "" });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
          Add Partner
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-[var(--card)] p-6 rounded-xl border border-[var(--border)] flex items-center gap-4">
          <div className="p-4 rounded-full bg-red-500/10 text-red-400">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--muted-foreground)]">Total Pending Liabilities</p>
            <h3 className="text-2xl font-bold text-[var(--foreground)] mt-1">₹{totalPending.toLocaleString('en-IN')}</h3>
          </div>
        </div>
        <div className="bg-[var(--card)] p-6 rounded-xl border border-[var(--border)] flex items-center gap-4">
          <div className="p-4 rounded-full bg-green-500/10 text-green-400">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--muted-foreground)]">Total Paid Out</p>
            <h3 className="text-2xl font-bold text-[var(--foreground)] mt-1">₹{totalPaidOut.toLocaleString('en-IN')}</h3>
          </div>
        </div>
      </div>

      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-[var(--background)]/50">
          <div className="relative w-full md:w-auto md:flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
            <input 
              type="text" 
              placeholder="Search partners..." 
              className="w-full pl-9 pr-4 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-sm text-[var(--muted-foreground)]">
                <th className="p-4 font-medium">Partner Name</th>
                <th className="p-4 font-medium text-right">Total Owed</th>
                <th className="p-4 font-medium text-right">Amount Paid</th>
                <th className="p-4 font-medium text-right">Remaining Balance</th>
                <th className="p-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {partners.map((partner) => (
                <tr key={partner.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]/50 transition-colors">
                  <td className="p-4 font-medium text-[var(--foreground)] flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[var(--border)] text-[var(--foreground)] flex items-center justify-center font-bold">
                      {partner.name.charAt(0)}
                    </div>
                    {partner.name}
                  </td>
                  <td className="p-4 text-right text-[var(--muted-foreground)]">₹{Number(partner.totalOwed).toLocaleString('en-IN')}</td>
                  <td className="p-4 text-right text-[var(--muted-foreground)]">₹{Number(partner.totalPaid).toLocaleString('en-IN')}</td>
                  <td className="p-4 text-right">
                    <span className={`font-medium ${
                      Number(partner.remaining) > 0 ? "text-red-400" : "text-green-400"
                    }`}>
                      ₹{Number(partner.remaining).toLocaleString('en-IN')}
                    </span>
                  </td>

                  <td className="p-4 text-center">
                    <button 
                      onClick={() => handleRecordPayout(partner.id)}
                      className="text-[var(--primary)] hover:underline text-sm font-medium mr-4"
                    >
                      Record Payout
                    </button>
                    <button 
                      onClick={() => {
                        setEditingId(partner.id);
                        setNewPartner({
                          name: partner.name,
                          totalOwed: partner.totalOwed,
                          totalPaid: partner.totalPaid,
                          remaining: partner.remaining
                        });
                        setIsModalOpen(true);
                      }}
                      className="text-[var(--primary)] hover:underline text-sm font-medium mr-4"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => setPartners(partners.filter(p => p.id !== partner.id))}
                      className="text-[var(--muted-foreground)] hover:text-red-400 transition-colors text-sm font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => {
        setIsModalOpen(false);
        setEditingId(null);
        setNewPartner({ name: "", totalOwed: "", totalPaid: "", remaining: "" });
      }} title={editingId ? "Edit Partner" : "Add New Partner"}>
        <form onSubmit={handleAddPartner} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Partner Name</label>
            <input 
              required
              type="text" 
              value={newPartner.name}
              onChange={e => setNewPartner({...newPartner, name: e.target.value})}
              className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Total Owed (₹)</label>
              <input 
                required
                type="number" 
                value={newPartner.totalOwed}
                onChange={e => setNewPartner({...newPartner, totalOwed: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Amount Paid (₹)</label>
              <input 
                required
                type="number" 
                value={newPartner.totalPaid}
                onChange={e => setNewPartner({...newPartner, totalPaid: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>
          <button type="submit" className="w-full bg-[var(--primary)] text-[var(--primary-foreground)] py-2 rounded-lg font-medium mt-4 hover:opacity-90">
            Save Partner
          </button>
        </form>
      </Modal>
    </div>
  );
}
