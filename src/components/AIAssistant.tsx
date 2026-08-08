"use client";

import { useState, useRef } from "react";
import { MessageSquare, X, Send, Bot, Paperclip, Image as ImageIcon } from "lucide-react";
import { useAppContext } from "@/contexts/AppContext";

export default function AIAssistant() {
  const { 
    expenses, setExpenses,
    clients, setClients,
    clientPayments, setClientPayments,
    clientServices, setClientServices
  } = useAppContext();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string, image?: string }[]>([
    { role: 'assistant', content: 'Hello! I am Diginoor AI. Upload a bill, or ask me to log an expense or client payment.' }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFileBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAction = (action: any) => {
    switch(action.type) {
      case 'ADD_EXPENSE':
        setExpenses((prev) => [
          {
            id: prev.length > 0 ? Math.max(...prev.map(e => e.id)) + 1 : 1,
            date: action.payload.date || new Date().toISOString().split('T')[0],
            category: action.payload.category || "Other",
            amount: action.payload.amount,
            description: action.payload.description
          },
          ...prev,
        ]);
        break;
      case 'ADD_CLIENT':
        setClients((prev) => [
          ...prev,
          {
            id: prev.length > 0 ? Math.max(...prev.map(c => c.id)) + 1 : 1,
            name: action.payload.name,
            phone: action.payload.phone || "Not Provided",
            email: action.payload.email || "Not Provided",
            status: "Active"
          }
        ]);
        break;
      case 'ADD_CLIENT_PAYMENT': {
        let clientId = null;
        if (action.payload.clientName) {
            const found = clients.find(c => c.name.toLowerCase().includes(action.payload.clientName.toLowerCase()));
            if (found) clientId = found.id;
        }
        if (clientId) {
            setClientPayments((prev) => [
                ...prev,
                {
                    id: prev.length > 0 ? Math.max(...prev.map(p => p.id)) + 1 : 1,
                    clientId: clientId,
                    date: action.payload.date || new Date().toISOString().split('T')[0],
                    amount: action.payload.amount,
                    notes: action.payload.notes || "Added via AI"
                }
            ]);
        }
        break;
      }
      case 'ADD_SERVICE': {
        let clientId = null;
        if (action.payload.clientName) {
            const found = clients.find(c => c.name.toLowerCase().includes(action.payload.clientName.toLowerCase()));
            if (found) clientId = found.id;
        }
        if (clientId) {
            setClientServices((prev) => [
                ...prev,
                {
                    id: prev.length > 0 ? Math.max(...prev.map(s => s.id)) + 1 : 1,
                    clientId: clientId,
                    service: action.payload.service,
                    date: action.payload.date || new Date().toISOString().split('T')[0],
                    quantity: action.payload.quantity || "1",
                    amount: action.payload.amount
                }
            ]);
        }
        break;
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !fileBase64) || isLoading) return;

    const userMessage = input.trim();
    const currentFile = fileBase64;
    
    setInput("");
    setFileBase64(null);
    setFileName(null);
    
    const newMessages = [...messages, { role: 'user' as const, content: userMessage, image: currentFile || undefined }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          messages: newMessages,
          clients: clients.map(c => c.name)
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch response');
      }

      const data = await response.json();
      
      if (data.action) {
        handleAction(data.action);
      }
      
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error processing that.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50">
      {isOpen ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl w-[calc(100vw-2rem)] sm:w-96 h-[calc(100vh-6rem)] max-h-[600px] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[var(--primary)] p-4 flex justify-between items-center text-[var(--primary-foreground)]">
            <div className="flex items-center gap-2 font-bold">
              <Bot className="w-5 h-5" />
              Diginoor AI
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-black/10 p-1 rounded-md transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] rounded-lg p-3 text-sm ${
                  msg.role === 'user' 
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' 
                    : 'bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)]'
                }`}>
                  {msg.image && (
                    <img src={msg.image} alt="Upload" className="w-full h-32 object-cover rounded-md mb-2" />
                  )}
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] rounded-lg p-3 text-sm">
                  <div className="flex space-x-1 items-center h-4">
                    <div className="w-1.5 h-1.5 bg-[var(--muted-foreground)] rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-1.5 h-1.5 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* File Preview */}
          {fileBase64 && (
             <div className="px-3 py-2 bg-[var(--background)] border-t border-[var(--border)] flex justify-between items-center text-xs text-[var(--muted-foreground)]">
                 <div className="flex items-center gap-2 truncate">
                    <ImageIcon className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{fileName}</span>
                 </div>
                 <button onClick={() => { setFileBase64(null); setFileName(null); }} className="hover:text-red-400">
                     <X className="w-3 h-3" />
                 </button>
             </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-[var(--border)] bg-[var(--background)] flex gap-2 items-end">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange}
            />
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors h-10"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message or upload..."
              className="flex-1 bg-[var(--card)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] h-10"
              disabled={isLoading}
            />
            <button 
              type="submit" 
              disabled={isLoading || (!input.trim() && !fileBase64)}
              className="bg-[var(--primary)] text-[var(--primary-foreground)] p-2 rounded-md disabled:opacity-50 hover:opacity-90 transition-opacity h-10 flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-[var(--primary)] text-[var(--primary-foreground)] p-4 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}
