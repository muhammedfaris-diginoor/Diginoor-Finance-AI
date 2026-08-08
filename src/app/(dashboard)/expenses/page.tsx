"use client";

import { useState } from "react";
import { Receipt, Plus, Search, Filter } from "lucide-react";
import Modal from "@/components/Modal";
import { useAppContext } from "@/contexts/AppContext";

export default function ExpensesPage() {
  const { expenses, setExpenses } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newExpense, setNewExpense] = useState({ date: "", category: "Marketing", amount: "", description: "" });
  const [editingId, setEditingId] = useState<number | null>(null);

  const handleDeleteExpense = (id: number) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setExpenses(expenses.map(exp => exp.id === editingId ? { 
        ...exp, 
        ...newExpense
      } : exp));
    } else {
      setExpenses([
        {
          id: expenses.length > 0 ? Math.max(...expenses.map(e => e.id)) + 1 : 1,
          ...newExpense
        },
        ...expenses,
      ]);
    }
    setIsModalOpen(false);
    setEditingId(null);
    setNewExpense({ date: "", category: "Marketing", amount: "", description: "" });
  };

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] tracking-tight">Expenses</h1>
          <p className="text-[var(--muted-foreground)] mt-1">Track and categorize your business expenses.</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setNewExpense({ date: "", category: "Marketing", amount: "", description: "" });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
          Log Expense
        </button>
      </div>

      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-[var(--background)]/50">
          <div className="relative w-full md:w-auto md:flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
            <input 
              type="text" 
              placeholder="Search expenses..." 
              className="w-full pl-9 pr-4 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 border border-[var(--border)] rounded-md text-sm text-[var(--foreground)] hover:bg-[var(--background)] transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-sm text-[var(--muted-foreground)]">
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Description</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium text-right">Amount</th>
                <th className="p-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {expenses.map((expense) => (
                <tr key={expense.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]/50 transition-colors">
                  <td className="p-4 text-[var(--muted-foreground)]">{expense.date}</td>
                  <td className="p-4 font-medium text-[var(--foreground)]">{expense.description}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20">
                      {expense.category}
                    </span>
                  </td>
                  <td className="p-4 text-right font-medium text-[var(--foreground)]">₹{Number(expense.amount).toLocaleString('en-IN')}</td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => {
                        setEditingId(expense.id);
                        setNewExpense({
                          date: expense.date,
                          category: expense.category,
                          amount: expense.amount,
                          description: expense.description
                        });
                        setIsModalOpen(true);
                      }}
                      className="text-[var(--primary)] hover:underline text-sm font-medium mr-4"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteExpense(expense.id)}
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
        setNewExpense({ date: "", category: "Marketing", amount: "", description: "" });
      }} title={editingId ? "Edit Expense" : "Log New Expense"}>
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Description</label>
            <input 
              required
              type="text" 
              value={newExpense.description}
              onChange={e => setNewExpense({...newExpense, description: e.target.value})}
              className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Amount (₹)</label>
              <input 
                required
                type="number" 
                value={newExpense.amount}
                onChange={e => setNewExpense({...newExpense, amount: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Date</label>
              <input 
                required
                type="date" 
                value={newExpense.date}
                onChange={e => setNewExpense({...newExpense, date: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Category</label>
            <select 
              value={newExpense.category}
              onChange={e => setNewExpense({...newExpense, category: e.target.value})}
              className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            >
              <option value="Marketing">Marketing</option>
              <option value="Gear">Gear</option>
              <option value="Travel">Travel</option>
              <option value="Office">Office</option>
              <option value="Software">Software</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <button type="submit" className="w-full bg-[var(--primary)] text-[var(--primary-foreground)] py-2 rounded-lg font-medium mt-4 hover:opacity-90">
            Save Expense
          </button>
        </form>
      </Modal>
    </div>
  );
}
