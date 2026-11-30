export type Dress = { theme: string; colors: string[]; description: string; clothing: string; accessories: string; images: string[] };
export type Payment = { bank: string; account: string; owner: string; memo: string; due: string | null };
export type Flags = { registrationOpen: boolean; invitationsPublished: boolean; dressPublished: boolean; monitaWheelOpen: boolean; monitaReleased: boolean };
export type EventData = {
  me: { name: string; confirmed: boolean; wish?: string | null; dressCode?: string | null; monitaWants: string[]; monitaAvoids: string[]; dressPartner: string | null; monitaAssigned: boolean; monitaReceiver: string | null };
  flags: Flags; dress: Dress | null; payment: Payment | null;
  announcements: { id: string; text: string; at: string }[];
  activities: { id: string; time: string; title: string }[];
  otherExpenses: number; photos: string[];
  participants: { name: string; confirmed: boolean }[];
};
