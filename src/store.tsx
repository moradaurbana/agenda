import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Realtor, Visit, AppData, VisitStatus } from './types';

interface StoreContextType {
  realtors: Realtor[];
  visits: Visit[];
  addRealtor: (realtor: Omit<Realtor, 'id' | 'active'>) => void;
  updateRealtor: (id: string, realtor: Partial<Omit<Realtor, 'id'>>) => void;
  deleteRealtor: (id: string) => void;
  addVisit: (visit: Omit<Visit, 'id' | 'status'>) => void;
  updateVisit: (id: string, visit: Partial<Omit<Visit, 'id'>>) => void;
  deleteVisit: (id: string) => void;
  stats: {
    totalScheduled: number;
    totalConfirmed: number;
    totalCanceled: number;
    visitsByRealtor: Record<string, { scheduled: number; confirmed: number; canceled: number }>;
  };
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [realtors, setRealtors] = useState<Realtor[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);

  // Buscar estado inicial do backend Local
  const fetchData = async () => {
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const data = await res.json();
        setRealtors(data.realtors);
        setVisits(data.visits);
      }
    } catch(err) {
      console.error("Erro ao carregar dados", err);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll a cada 5 segundos para caso o webhook do N8N altere algo no backend ou o Lembrete dispare
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const addRealtor = async (data: Omit<Realtor, 'id' | 'active'>) => {
    const res = await fetch('/api/realtors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if(res.ok) {
      const newRealtor = await res.json();
      setRealtors([...realtors, newRealtor]);
    }
  };

  const updateRealtor = async (id: string, data: Partial<Omit<Realtor, 'id'>>) => {
    const res = await fetch(`/api/realtors/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if(res.ok) {
      setRealtors(realtors.map(r => (r.id === id ? { ...r, ...data } : r)));
    }
  };

  const deleteRealtor = async (id: string) => {
    const res = await fetch(`/api/realtors/${id}`, { method: 'DELETE' });
    if(res.ok) {
      setRealtors(realtors.filter(r => r.id !== id));
    }
  };

  const addVisit = async (data: Omit<Visit, 'id' | 'status'>) => {
    const res = await fetch('/api/visits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if(res.ok) {
      const newVisit = await res.json();
      setVisits([...visits, newVisit]);
    }
  };

  const updateVisit = async (id: string, data: Partial<Omit<Visit, 'id'>>) => {
    const res = await fetch(`/api/visits/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if(res.ok) {
      setVisits(visits.map(v => {
        if (v.id === id) {
          return { ...v, ...data };
        }
        return v;
      }));
    }
  };

  const deleteVisit = async (id: string) => {
    const res = await fetch(`/api/visits/${id}`, { method: 'DELETE' });
    if(res.ok) {
      setVisits(visits.filter(v => v.id !== id));
    }
  };

  const stats = {
    totalScheduled: visits.filter(v => v.status === 'agendada').length,
    totalConfirmed: visits.filter(v => v.status === 'confirmada').length,
    totalCanceled: visits.filter(v => v.status === 'cancelada').length,
    visitsByRealtor: realtors.reduce((acc, realtor) => {
      const realtorVisits = visits.filter(v => v.realtorId === realtor.id);
      acc[realtor.id] = {
        scheduled: realtorVisits.filter(v => v.status === 'agendada').length,
        confirmed: realtorVisits.filter(v => v.status === 'confirmada').length,
        canceled: realtorVisits.filter(v => v.status === 'cancelada').length,
      };
      return acc;
    }, {} as Record<string, { scheduled: number; confirmed: number; canceled: number }>),
  };

  return (
    <StoreContext.Provider value={{ realtors, visits, addRealtor, updateRealtor, deleteRealtor, addVisit, updateVisit, deleteVisit, stats }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
