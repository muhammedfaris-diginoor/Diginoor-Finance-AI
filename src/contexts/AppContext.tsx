"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

// --- Mock Data ---

const initialClients = [
  { id: 1, name: "SKSVB Kozhikode", phone: "+91 98765 00001", email: "sksvb@example.com", status: "Active" },
  { id: 2, name: "Wafy College Kalanthode", phone: "+91 98765 00002", email: "wafy@example.com", status: "Active" },
  { id: 3, name: "Camera Rent", phone: "+91 98765 00003", email: "camera@example.com", status: "Active" },
  { id: 4, name: "Jamia Badriyya Islamiyya", phone: "+91 98765 00004", email: "jamia@example.com", status: "Active" },
  { id: 5, name: "Mishvar", phone: "+91 98765 00005", email: "mishvar@example.com", status: "Active" },
  { id: 6, name: "Muneer- 15th ward", phone: "+91 98765 00006", email: "muneer@example.com", status: "Active" },
  { id: 7, name: "Logo (Hikma Insight, Deen Cart)", phone: "+91 98765 00007", email: "logo@example.com", status: "Active" },
];

const initialClientServices = [
  { id: 1, clientId: 1, service: "General Service", date: "2026-02-14", quantity: "1", amount: "1500" },
  { id: 2, clientId: 2, service: "General Service", date: "2026-03-07", quantity: "1", amount: "1000" },
  { id: 3, clientId: 3, service: "Camera Rent", date: "2026-03-07", quantity: "1", amount: "2000" },
  { id: 4, clientId: 4, service: "General Service", date: "2026-05-20", quantity: "1", amount: "1250" },
  { id: 5, clientId: 5, service: "General Service", date: "2026-07-01", quantity: "1", amount: "7000" },
  { id: 6, clientId: 6, service: "General Service", date: "2026-07-08", quantity: "1", amount: "2500" },
  { id: 7, clientId: 7, service: "Logo Design", date: "2026-07-13", quantity: "1", amount: "4000" },
];

const initialClientPayments = [
  { id: 1, clientId: 1, date: "2026-02-14", amount: "1500", notes: "Fully Paid" },
  { id: 2, clientId: 2, date: "2026-03-07", amount: "1000", notes: "Fully Paid" },
  { id: 3, clientId: 3, date: "2026-03-07", amount: "2000", notes: "Fully Paid" },
  { id: 4, clientId: 4, date: "2026-05-20", amount: "1250", notes: "Fully Paid" },
  { id: 5, clientId: 5, date: "2026-07-01", amount: "7000", notes: "Fully Paid" },
  { id: 6, clientId: 6, date: "2026-07-08", amount: "2500", notes: "Fully Paid" },
  { id: 7, clientId: 7, date: "2026-07-13", amount: "4000", notes: "Fully Paid" },
];

const initialExpenses = [
  { id: 1, date: "2025-07-30", category: "Gear", amount: "41500", description: "Lumix G85k (camera with accessories)" },
  { id: 2, date: "2025-07-31", category: "Gear", amount: "1554", description: "Pibox Video Capture Card" },
  { id: 3, date: "2025-08-01", category: "Gear", amount: "1300", description: "Sandisk 64GB,200M/S" },
  { id: 4, date: "2025-09-06", category: "Gear", amount: "5983", description: "Dummy Battery Power Adapter Kit DMW-BLC12" },
  { id: 5, date: "2025-09-11", category: "Gear", amount: "907", description: "Portronics Mport 8 USB-C Hub" },
  { id: 6, date: "2025-09-12", category: "Gear", amount: "970", description: "Audio Cable" },
  { id: 7, date: "2026-02-01", category: "Gear", amount: "150", description: "Headset" },
  { id: 8, date: "2026-02-01", category: "Office", amount: "60", description: "Power Socket" },
  { id: 9, date: "2026-03-08", category: "Software", amount: "2299", description: "Fn Font" },
  { id: 10, date: "2026-07-30", category: "Other", amount: "12500", description: "Partnership Registration (Abdurahiman Irshad & Associates)" },
  { id: 11, date: "2026-08-06", category: "Office", amount: "299", description: "VI SIM Activation (FIXPOINT)" }
];

const initialLoans = [
  { id: 1, lender: "Loan-001", type: "Bank", totalAmount: "70000", principal: "53593", interest: "0%", issueDate: "2023-01-01", emi: "0" },
];

const initialPartners = [
  { id: 1, name: "Faris", totalOwed: "25000", totalPaid: "14500", remaining: "10500" },
  { id: 2, name: "Mufeed", totalOwed: "25000", totalPaid: "0", remaining: "25000" },
  { id: 3, name: "Jaseel", totalOwed: "25000", totalPaid: "0", remaining: "25000" },
  { id: 4, name: "Edwin", totalOwed: "25000", totalPaid: "0", remaining: "25000" },
];

const initialServices = [
  { id: 1, name: "Video Editing (Basic)", baselinePrice: "10000", clientsUsing: 5 },
  { id: 2, name: "Photography Session", baselinePrice: "15000", clientsUsing: 2 },
  { id: 3, name: "Brand Identity Design", baselinePrice: "25000", clientsUsing: 4 },
  { id: 4, name: "Social Media Management", baselinePrice: "20000", clientsUsing: 8 },
];

// --- Types ---

type AppContextType = {
  clients: any[];
  setClients: React.Dispatch<React.SetStateAction<any[]>>;
  clientServices: any[];
  setClientServices: React.Dispatch<React.SetStateAction<any[]>>;
  clientPayments: any[];
  setClientPayments: React.Dispatch<React.SetStateAction<any[]>>;
  expenses: any[];
  setExpenses: React.Dispatch<React.SetStateAction<any[]>>;
  loans: any[];
  setLoans: React.Dispatch<React.SetStateAction<any[]>>;
  partners: any[];
  setPartners: React.Dispatch<React.SetStateAction<any[]>>;
  services: any[];
  setServices: React.Dispatch<React.SetStateAction<any[]>>;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState(initialClients);
  const [clientServices, setClientServices] = useState(initialClientServices);
  const [clientPayments, setClientPayments] = useState(initialClientPayments);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [loans, setLoans] = useState(initialLoans);
  const [partners, setPartners] = useState(initialPartners);
  const [services, setServices] = useState(initialServices);

  return (
    <AppContext.Provider
      value={{
        clients, setClients,
        clientServices, setClientServices,
        clientPayments, setClientPayments,
        expenses, setExpenses,
        loans, setLoans,
        partners, setPartners,
        services, setServices,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
