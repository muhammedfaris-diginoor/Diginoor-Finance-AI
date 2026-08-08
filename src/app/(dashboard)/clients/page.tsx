"use client";

import { useState } from "react";
import { Users, Plus, Search, ArrowLeft, Box, IndianRupee } from "lucide-react";
import Modal from "@/components/Modal";

import { useAppContext } from "@/contexts/AppContext";

export default function ClientsPage() {
  const { 
    clients, setClients, 
    clientServices, setClientServices, 
    clientPayments, setClientPayments 
  } = useAppContext();
  
  // Client Management State
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({ name: "", phone: "", email: "", status: "Active" });
  const [editingClientId, setEditingClientId] = useState<number | null>(null);

  // Sub-view State
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);

  // Client Service Management State
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [newClientService, setNewClientService] = useState({ service: "", date: "", quantity: "1", amount: "" });
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);

  // Client Payment Management State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [newPayment, setNewPayment] = useState({ date: "", amount: "", notes: "" });
  const [editingPaymentId, setEditingPaymentId] = useState<number | null>(null);

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingClientId) {
      setClients(clients.map(c => c.id === editingClientId ? { ...c, ...newClient } : c));
    } else {
      setClients([
        ...clients,
        {
          id: clients.length > 0 ? Math.max(...clients.map(c => c.id)) + 1 : 1,
          ...newClient,
        }
      ]);
    }
    setIsClientModalOpen(false);
    setEditingClientId(null);
    setNewClient({ name: "", phone: "", email: "", status: "Active" });
  };

  const handleAddClientService = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingServiceId) {
      setClientServices(clientServices.map(s => s.id === editingServiceId ? {
        ...s,
        ...newClientService
      } : s));
    } else {
      setClientServices([
        ...clientServices,
        {
          id: clientServices.length > 0 ? Math.max(...clientServices.map(s => s.id)) + 1 : 1,
          clientId: selectedClientId!,
          ...newClientService
        }
      ]);
    }
    setIsServiceModalOpen(false);
    setEditingServiceId(null);
    setNewClientService({ service: "", date: "", quantity: "1", amount: "" });
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPaymentId) {
      setClientPayments(clientPayments.map(p => p.id === editingPaymentId ? {
        ...p,
        ...newPayment
      } : p));
    } else {
      setClientPayments([
        ...clientPayments,
        {
          id: clientPayments.length > 0 ? Math.max(...clientPayments.map(p => p.id)) + 1 : 1,
          clientId: selectedClientId!,
          ...newPayment
        }
      ]);
    }
    setIsPaymentModalOpen(false);
    setEditingPaymentId(null);
    setNewPayment({ date: "", amount: "", notes: "" });
  };

  if (selectedClientId) {
    const client = clients.find(c => c.id === selectedClientId);
    const services = clientServices.filter(s => s.clientId === selectedClientId);
    const payments = clientPayments.filter(p => p.clientId === selectedClientId);

    const totalBilled = services.reduce((sum, s) => sum + (Number(s.amount || 0) * Number(s.quantity || 1)), 0);
    const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const outstanding = Math.max(0, totalBilled - totalPaid);

    return (
      <div className="p-4 md:p-8 space-y-6 md:space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <button 
            onClick={() => setSelectedClientId(null)}
            className="p-2 bg-[var(--card)] border border-[var(--border)] rounded-lg text-[var(--foreground)] hover:bg-[var(--background)] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-[var(--foreground)] tracking-tight">{client?.name}</h1>
            <p className="text-[var(--muted-foreground)] mt-1">{client?.phone} | {client?.email}</p>
          </div>
          <div className="w-full md:w-auto md:ml-auto flex justify-between md:justify-end gap-4 md:gap-6 text-right overflow-x-auto pb-2 md:pb-0">
            <div>
              <p className="text-sm text-[var(--muted-foreground)]">Total Billed</p>
              <p className="text-xl font-bold text-[var(--foreground)]">₹{totalBilled.toLocaleString('en-IN')}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--muted-foreground)]">Total Paid</p>
              <p className="text-xl font-bold text-green-400">₹{totalPaid.toLocaleString('en-IN')}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--muted-foreground)]">Outstanding</p>
              <p className="text-xl font-bold text-red-400">₹{outstanding.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>

        {/* Services Section */}
        <div>
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-4">
            <h2 className="text-lg md:text-xl font-semibold text-[var(--foreground)]">Services Provided</h2>
            <button 
              onClick={() => {
                setEditingServiceId(null);
                setNewClientService({ service: "", date: "", quantity: "1", amount: "" });
                setIsServiceModalOpen(true);
              }}
              className="flex items-center gap-2 bg-[var(--primary)] text-[var(--primary-foreground)] px-3 py-1.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Log Service
            </button>
          </div>
          <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] text-sm text-[var(--muted-foreground)]">
                    <th className="p-4 font-medium">Service</th>
                    <th className="p-4 font-medium">Date & Qty</th>
                    <th className="p-4 font-medium text-right">Amount Billed</th>
                    <th className="p-4 font-medium text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {services.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-[var(--muted-foreground)]">
                        No services logged for this client yet.
                      </td>
                    </tr>
                  ) : services.map((service) => (
                    <tr key={service.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-md bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                            <Box className="w-4 h-4" />
                          </div>
                          <span className="font-medium text-[var(--foreground)]">{service.service}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-[var(--foreground)]">{service.date}</div>
                        <div className="text-xs text-[var(--muted-foreground)]">Qty: {service.quantity}</div>
                      </td>
                      <td className="p-4 text-right font-medium text-[var(--foreground)]">₹{(Number(service.amount) * Number(service.quantity || 1)).toLocaleString('en-IN')}</td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => {
                            setEditingServiceId(service.id);
                            setNewClientService({
                              service: service.service,
                              date: service.date,
                              quantity: service.quantity,
                              amount: service.amount
                            });
                            setIsServiceModalOpen(true);
                          }}
                          className="text-[var(--primary)] hover:underline text-sm font-medium mr-4"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => setClientServices(clientServices.filter(s => s.id !== service.id))}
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
        </div>

        {/* Payments Section */}
        <div>
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-4">
            <h2 className="text-lg md:text-xl font-semibold text-[var(--foreground)]">Payments Received</h2>
            <button 
              onClick={() => {
                setEditingPaymentId(null);
                setNewPayment({ date: "", amount: "", notes: "" });
                setIsPaymentModalOpen(true);
              }}
              className="flex items-center gap-2 bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-green-500/30 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Log Payment
            </button>
          </div>
          <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] text-sm text-[var(--muted-foreground)]">
                    <th className="p-4 font-medium">Payment Date</th>
                    <th className="p-4 font-medium">Notes / Reference</th>
                    <th className="p-4 font-medium text-right">Amount Paid</th>
                    <th className="p-4 font-medium text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-[var(--muted-foreground)]">
                        No payments logged for this client yet.
                      </td>
                    </tr>
                  ) : payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]/50 transition-colors">
                      <td className="p-4 font-medium text-[var(--foreground)]">{payment.date}</td>
                      <td className="p-4 text-[var(--muted-foreground)]">{payment.notes || '-'}</td>
                      <td className="p-4 text-right font-bold text-green-400">₹{Number(payment.amount).toLocaleString('en-IN')}</td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => {
                            setEditingPaymentId(payment.id);
                            setNewPayment({
                              date: payment.date,
                              notes: payment.notes,
                              amount: payment.amount
                            });
                            setIsPaymentModalOpen(true);
                          }}
                          className="text-[var(--primary)] hover:underline text-sm font-medium mr-4"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => setClientPayments(clientPayments.filter(p => p.id !== payment.id))}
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
        </div>

        {/* Service Modal */}
        <Modal isOpen={isServiceModalOpen} onClose={() => {
          setIsServiceModalOpen(false);
          setEditingServiceId(null);
          setNewClientService({ service: "", date: "", quantity: "1", amount: "" });
        }} title={editingServiceId ? "Edit Service" : "Log Service"}>
          <form onSubmit={handleAddClientService} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Service Details</label>
              <input 
                required
                type="text" 
                value={newClientService.service}
                onChange={e => setNewClientService({...newClientService, service: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Date</label>
                <input 
                  required
                  type="date" 
                  value={newClientService.date}
                  onChange={e => setNewClientService({...newClientService, date: e.target.value})}
                  className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Quantity</label>
                <input 
                  required
                  type="number" 
                  min="1"
                  value={newClientService.quantity}
                  onChange={e => setNewClientService({...newClientService, quantity: e.target.value})}
                  className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Unit Price (₹)</label>
              <input 
                required
                type="number" 
                value={newClientService.amount}
                onChange={e => setNewClientService({...newClientService, amount: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <button type="submit" className="w-full bg-[var(--primary)] text-[var(--primary-foreground)] py-2 rounded-lg font-medium mt-4 hover:opacity-90">
              Save Service
            </button>
          </form>
        </Modal>

        {/* Payment Modal */}
        <Modal isOpen={isPaymentModalOpen} onClose={() => {
          setIsPaymentModalOpen(false);
          setEditingPaymentId(null);
          setNewPayment({ date: "", amount: "", notes: "" });
        }} title={editingPaymentId ? "Edit Payment" : "Log Payment"}>
          <form onSubmit={handleAddPayment} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Payment Date</label>
              <input 
                required
                type="date" 
                value={newPayment.date}
                onChange={e => setNewPayment({...newPayment, date: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Amount Paid (₹)</label>
              <input 
                required
                type="number" 
                value={newPayment.amount}
                onChange={e => setNewPayment({...newPayment, amount: e.target.value})}
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Notes / Reference</label>
              <input 
                type="text" 
                value={newPayment.notes}
                onChange={e => setNewPayment({...newPayment, notes: e.target.value})}
                placeholder="e.g. UPI, NEFT, Cheque No..."
                className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <button type="submit" className="w-full bg-green-500 text-white py-2 rounded-lg font-medium mt-4 hover:opacity-90">
              Save Payment
            </button>
          </form>
        </Modal>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] tracking-tight">Clients</h1>
          <p className="text-[var(--muted-foreground)] mt-1">Manage your client directory and track payments.</p>
        </div>
        <button 
          onClick={() => {
            setEditingClientId(null);
            setNewClient({ name: "", phone: "", email: "", status: "Active" });
            setIsClientModalOpen(true);
          }}
          className="flex items-center gap-2 bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
          Add Client
        </button>
      </div>

      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-[var(--background)]/50">
          <div className="relative w-full md:w-auto md:flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
            <input 
              type="text" 
              placeholder="Search clients..." 
              className="w-full pl-9 pr-4 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-sm text-[var(--muted-foreground)]">
                <th className="p-4 font-medium">Client Name</th>
                <th className="p-4 font-medium">Contact</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Amount Paid</th>
                <th className="p-4 font-medium text-right">Outstanding</th>
                <th className="p-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {clients.map((client) => {
                const cServices = clientServices.filter(s => s.clientId === client.id);
                const cPayments = clientPayments.filter(p => p.clientId === client.id);
                
                const totalBilled = cServices.reduce((sum, s) => sum + (Number(s.amount || 0) * Number(s.quantity || 1)), 0);
                const totalPaid = cPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
                const outstanding = Math.max(0, totalBilled - totalPaid);

                return (
                  <tr key={client.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]/50 transition-colors">
                    <td className="p-4">
                      <button onClick={() => setSelectedClientId(client.id)} className="flex items-center gap-3 group text-left">
                        <div className="w-8 h-8 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center font-bold group-hover:bg-[var(--primary)]/20 transition-colors">
                          {client.name.charAt(0)}
                        </div>
                        <span className="font-medium text-[var(--foreground)] group-hover:text-[var(--primary)] group-hover:underline transition-colors">{client.name}</span>
                      </button>
                    </td>
                    <td className="p-4">
                      <div className="text-[var(--foreground)]">{client.phone}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">{client.email}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        client.status === 'Active' 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-[var(--muted)] text-[var(--muted-foreground)]'
                      }`}>
                        {client.status}
                      </span>
                    </td>
                    <td className="p-4 text-right font-medium text-[var(--foreground)]">₹{totalPaid.toLocaleString('en-IN')}</td>
                    <td className="p-4 text-right">
                      <span className={`font-medium ${
                        outstanding > 0 ? "text-red-400" : "text-[var(--muted-foreground)]"
                      }`}>
                        {outstanding > 0 ? `₹${outstanding.toLocaleString('en-IN')}` : '₹0'}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => {
                          setEditingClientId(client.id);
                          setNewClient({
                            name: client.name,
                            phone: client.phone,
                            email: client.email,
                            status: client.status || "Active"
                          });
                          setIsClientModalOpen(true);
                        }}
                        className="text-[var(--primary)] hover:underline text-sm font-medium mr-4"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => setClients(clients.filter(c => c.id !== client.id))}
                        className="text-red-400 hover:underline text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isClientModalOpen} onClose={() => {
        setIsClientModalOpen(false);
        setEditingClientId(null);
        setNewClient({ name: "", phone: "", email: "", status: "Active" });
      }} title={editingClientId ? "Edit Client" : "Add New Client"}>
        <form onSubmit={handleAddClient} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Company / Name</label>
            <input 
              required
              type="text" 
              value={newClient.name}
              onChange={e => setNewClient({...newClient, name: e.target.value})}
              className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Phone</label>
            <input 
              required
              type="text" 
              value={newClient.phone}
              onChange={e => setNewClient({...newClient, phone: e.target.value})}
              className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Email</label>
            <input 
              required
              type="email" 
              value={newClient.email}
              onChange={e => setNewClient({...newClient, email: e.target.value})}
              className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">Status</label>
            <select 
              value={newClient.status}
              onChange={e => setNewClient({...newClient, status: e.target.value})}
              className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <button type="submit" className="w-full bg-[var(--primary)] text-[var(--primary-foreground)] py-2 rounded-lg font-medium mt-4 hover:opacity-90">
            Save Client
          </button>
        </form>
      </Modal>
    </div>
  );
}
