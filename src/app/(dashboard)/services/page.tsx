"use client";

import { useState } from "react";
import { Box, Plus, Search } from "lucide-react";
import Modal from "@/components/Modal";
import { useAppContext } from "@/contexts/AppContext";

export default function ServicesPage() {
  const { services, setServices } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newService, setNewService] = useState({ name: "", baselinePrice: "" });

  const [editingId, setEditingId] = useState<number | null>(null);

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setServices(services.map(s => s.id === editingId ? {
        ...s,
        name: newService.name,
        baselinePrice: newService.baselinePrice
      } : s));
    } else {
      setServices([
        ...services,
        {
          id: services.length > 0 ? Math.max(...services.map(s => s.id)) + 1 : 1,
          name: newService.name,
          baselinePrice: newService.baselinePrice,
          clientsUsing: 0,
        }
      ]);
    }
    setIsModalOpen(false);
    setEditingId(null);
    setNewService({ name: "", baselinePrice: "" });
  };

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] tracking-tight">Master Services List</h1>
          <p className="text-[var(--muted-foreground)] mt-1">Manage your service catalog and baseline pricing.</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setNewService({ name: "", baselinePrice: "" });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
          Add Service
        </button>
      </div>

      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-[var(--background)]/50">
          <div className="relative w-full md:w-auto md:flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
            <input 
              type="text" 
              placeholder="Search services..." 
              className="w-full pl-9 pr-4 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-sm text-[var(--muted-foreground)]">
                <th className="p-4 font-medium">Service Name</th>
                <th className="p-4 font-medium text-right">Baseline Price</th>
                <th className="p-4 font-medium text-center">Active Clients</th>
                <th className="p-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {services.map((service) => (
                <tr key={service.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]/50 transition-colors">
                  <td className="p-4 font-medium text-[var(--foreground)] flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                      <Box className="w-4 h-4" />
                    </div>
                    {service.name}
                  </td>
                  <td className="p-4 text-right font-medium text-[var(--foreground)]">₹{Number(service.baselinePrice).toLocaleString('en-IN')}</td>
                  <td className="p-4 text-center text-[var(--muted-foreground)]">
                    <span className="bg-[var(--background)] px-3 py-1 rounded-full border border-[var(--border)]">
                      {service.clientsUsing}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => {
                        setEditingId(service.id);
                        setNewService({ 
                          name: service.name, 
                          baselinePrice: service.baselinePrice
                        });
                        setIsModalOpen(true);
                      }}
                      className="text-[var(--primary)] hover:underline text-sm font-medium mr-4"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => setServices(services.filter(s => s.id !== service.id))}
                      className="text-red-400 hover:underline text-sm font-medium"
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
        setNewService({ name: "", baselinePrice: "" });
      }} title={editingId ? "Edit Service" : "Add New Service"}>
        <form onSubmit={handleAddService} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Service Name</label>
            <input 
              required
              type="text" 
              value={newService.name}
              onChange={e => setNewService({...newService, name: e.target.value})}
              className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Baseline Price (₹)</label>
            <input 
              required
              type="number" 
              value={newService.baselinePrice}
              onChange={e => setNewService({...newService, baselinePrice: e.target.value})}
              className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <button type="submit" className="w-full bg-[var(--primary)] text-[var(--primary-foreground)] py-2 rounded-lg font-medium mt-4 hover:opacity-90">
            Save Service
          </button>
        </form>
      </Modal>
    </div>
  );
}
