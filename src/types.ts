export type Realtor = {
  id: string;
  name: string;
  phone: string;
  email: string;
  active: boolean;
};

export type VisitStatus = 'agendada' | 'confirmada' | 'cancelada';

export type Visit = {
  id: string;
  realtorId: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  address: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: VisitStatus;
  reminderSent?: boolean;
};

export type AppData = {
  realtors: Realtor[];
  visits: Visit[];
};
