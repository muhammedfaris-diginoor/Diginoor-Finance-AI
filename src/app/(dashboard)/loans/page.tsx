"use client";

import { useState } from "react";
import { Landmark, Plus, Search, Calendar, Percent } from "lucide-react";
import Modal from "@/components/Modal";
import { useAppContext } from "@/contexts/AppContext";

export default function LoansPage() {
  const { loans, setLoans } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLoan, setNewLoan] = useState({ lender: "", type: "Bank", totalAmount: "", principal: "", interest: "", issueDate: "", emi: "" });

  const [editingId, setEditingId] = useState<number | null>(null);

  const handleLogEMI = (id: number) => {
    setLoans(loans.map(l => {
      if (l.id === id) {
        let currentPrincipal = Number(l.principal);
        let emi = Number(l.emi);
        if (!isNaN(currentPrincipal) && !isNaN(emi)) {
            const newPrincipal = Math.max(0, currentPrincipal - emi);
            return {
                ...l,
                principal: newPrincipal.toString()
            };
        }
      }
      return l;
    }));
    window.alert("EMI Logged Successfully!");
  };

  const handleAddLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setLoans(loans.map(l => l.id === editingId ? {
        ...l,
        ...newLoan
      } : l));
    } else {
      setLoans([
        ...loans,
        {
          id: loans.length > 0 ? Math.max(...loans.map(l => l.id)) + 1 : 1,
          ...newLoan,
          // When creating a new loan, outstanding (principal) starts as totalAmount if not specified
          principal: newLoan.principal || newLoan.totalAmount
        }
      ]);
    }
    setIsModalOpen(false);
    setEditingId(null);
    setNewLoan({ lender: "", type: "Bank", totalAmount: "", principal: "", interest: "", issueDate: "", emi: "" });
  };

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] tracking-tight">Loans & Debt</h1>
          <p className="text-[var(--muted-foreground)] mt-1">Track loans, interest rates, and EMI payments.</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setNewLoan({ lender: "", type: "Bank", totalAmount: "", principal: "", interest: "", issueDate: "", emi: "" });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
          Add Loan
        </button>
      </div>

      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-[var(--background)]/50">
          <div className="relative w-full md:w-auto md:flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
            <input 
              type="text" 
              placeholder="Search loans..." 
              className="w-full pl-9 pr-4 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-sm text-[var(--muted-foreground)]">
                <th className="p-4 font-medium">Lender Name</th>
                <th className="p-4 font-medium">Type</th>
                <th className="p-4 font-medium text-right">Loan Amount</th>
                <th className="p-4 font-medium text-right">Repaid</th>
                <th className="p-4 font-medium text-right">Outstanding</th>
                <th className="p-4 font-medium text-right">EMI</th>
                <th className="p-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {loans.map((loan) => {
                const totalAmt = Number(loan.totalAmount || loan.principal);
                const outstanding = Number(loan.principal);
                const repaid = Math.max(0, totalAmt - outstanding);
                
                return (
                <tr key={loan.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]/50 transition-colors">
                  <td className="p-4 font-medium text-[var(--foreground)] flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[var(--border)] text-[var(--foreground)] flex items-center justify-center">
                      <Landmark className="w-4 h-4" />
                    </div>
                    <div>
                        {loan.lender}
                        <div className="text-xs text-[var(--muted-foreground)] font-normal flex items-center gap-1 mt-0.5">
                            {loan.interest} <Percent className="w-3 h-3" /> | <Calendar className="w-3 h-3 ml-1" /> {loan.issueDate}
                        </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      loan.type === 'Bank' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                    }`}>
                      {loan.type}
                    </span>
                  </td>
                  <td className="p-4 text-right font-medium text-[var(--foreground)]">₹{totalAmt.toLocaleString('en-IN')}</td>
                  <td className="p-4 text-right text-green-400 font-medium">₹{repaid.toLocaleString('en-IN')}</td>
                  <td className="p-4 text-right text-red-400 font-medium">₹{outstanding.toLocaleString('en-IN')}</td>
                  <td className="p-4 text-right text-[var(--foreground)] font-medium">
                    {Number(loan.emi) > 0 ? `₹${Number(loan.emi).toLocaleString('en-IN')} / mo` : '-'}
                  </td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => handleLogEMI(loan.id)}
                      className="text-[var(--primary)] hover:underline text-sm font-medium mr-3"
                    >
                      Log EMI
                    </button>
                    <button 
                      onClick={() => {
                        setEditingId(loan.id);
                        setNewLoan({
                          lender: loan.lender,
                          type: loan.type,
                          totalAmount: loan.totalAmount || loan.principal,
                          principal: loan.principal,
                          interest: loan.interest,
                          issueDate: loan.issueDate,
                          emi: loan.emi
                        });
                        setIsModalOpen(true);
                      }}
                      className="text-[var(--primary)] hover:underline text-sm font-medium mr-3"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => setLoans(loans.filter(l => l.id !== loan.id))}
                      className="text-[var(--muted-foreground)] hover:text-red-400 transition-colors text-sm font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => {
        setIsModalOpen(false);
        setEditingId(null);
        setNewLoan({ lender: "", type: "Bank", totalAmount: "", principal: "", interest: "", issueDate: "", emi: "" });
      }} title={editingId ? "Edit Loan" : "Add New Loan"}>
        <form onSubmit={handleAddLoan} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Lender Name</label>
              <input 
                required
                type="text" 
                value={newLoan.lender}
                onChange={e => setNewLoan({...newLoan, lender: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Type</label>
              <select 
                value={newLoan.type}
                onChange={e => setNewLoan({...newLoan, type: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              >
                <option value="Bank">Bank</option>
                <option value="Person">Person</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Total Loan Amount (₹)</label>
              <input 
                required
                type="number" 
                value={newLoan.totalAmount}
                onChange={e => setNewLoan({...newLoan, totalAmount: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Outstanding Balance (₹)</label>
              <input 
                type="number" 
                value={newLoan.principal}
                onChange={e => setNewLoan({...newLoan, principal: e.target.value})}
                placeholder="Leave empty if new loan"
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Interest (%)</label>
              <input 
                required
                type="text" 
                value={newLoan.interest}
                onChange={e => setNewLoan({...newLoan, interest: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Issue Date</label>
              <input 
                required
                type="date" 
                value={newLoan.issueDate}
                onChange={e => setNewLoan({...newLoan, issueDate: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">EMI (₹)</label>
              <input 
                required
                type="number" 
                value={newLoan.emi}
                onChange={e => setNewLoan({...newLoan, emi: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>
          <button type="submit" className="w-full bg-[var(--primary)] text-[var(--primary-foreground)] py-2 rounded-lg font-medium mt-4 hover:opacity-90">
            Save Loan
          </button>
        </form>
      </Modal>
    </div>
  );
}
