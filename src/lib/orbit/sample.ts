export const SAMPLE_NOTE =
  "Simulated field data. Not connected to a live ad account. Figures describe a demonstration client, Northline Atelier.";

export const kpis = [
  { label: "Field attention", value: "128.4k" },
  { label: "Qualified conversations", value: "1,906" },
  { label: "Pieces in orbit", value: "36" },
  { label: "Message retention", value: "64%" },
];

export const reachSeries = [
  { week: "W1", reach: 18, qualified: 6 },
  { week: "W2", reach: 22, qualified: 7 },
  { week: "W3", reach: 21, qualified: 8 },
  { week: "W4", reach: 29, qualified: 11 },
  { week: "W5", reach: 34, qualified: 13 },
  { week: "W6", reach: 31, qualified: 12 },
  { week: "W7", reach: 38, qualified: 16 },
  { week: "W8", reach: 44, qualified: 18 },
  { week: "W9", reach: 41, qualified: 19 },
  { week: "W10", reach: 52, qualified: 23 },
  { week: "W11", reach: 57, qualified: 25 },
  { week: "W12", reach: 63, qualified: 28 },
];

export const channelMix = [
  { channel: "Film", share: 28 },
  { channel: "Journal", share: 22 },
  { channel: "Rooms", share: 18 },
  { channel: "Correspondence", share: 17 },
  { channel: "Social", share: 15 },
];

export const feed = [
  { time: "08:14", text: "Northline film cut locked for internal review." },
  { time: "09:02", text: "Journal essay on material silence cleared legal." },
  { time: "11:40", text: "Private viewing list expanded by fourteen names." },
  { time: "13:18", text: "Correspondence three rewritten. The discount line was removed." },
  { time: "16:05", text: "Competitor Halogen published a louder claim. Noted, not followed." },
  { time: "18:22", text: "Week twelve field report sealed as a simulation snapshot." },
];

export type Ticket = { id: string; title: string; column: "brief" | "orbit" | "review" | "released" };

export const seedTickets: Ticket[] = [
  { id: "t1", title: "Northline launch narrative", column: "review" },
  { id: "t2", title: "Material study — stills", column: "orbit" },
  { id: "t3", title: "Private viewing invitations", column: "orbit" },
  { id: "t4", title: "Quarter claim, one sentence", column: "brief" },
  { id: "t5", title: "Spring journal, issue 01", column: "released" },
  { id: "t6", title: "Room sequence for the Milan talk", column: "brief" },
];

export const seedWeek = [
  { day: "Mon", piece: "Field note" },
  { day: "Tue", piece: "Still, hands on clay" },
  { day: "Wed", piece: "Silence" },
  { day: "Thu", piece: "Journal excerpt" },
  { day: "Fri", piece: "Viewing reminder" },
  { day: "Sat", piece: "No transmission" },
  { day: "Sun", piece: "No transmission" },
];

export type Rival = { id: string; name: string; claim: string; gap: string; note: string };

export const seedRivals: Rival[] = [
  {
    id: "r1",
    name: "Meridian & Co",
    claim: "Full-funnel growth for ambitious brands.",
    gap: "Says everything. Owns nothing.",
    note: "",
  },
  {
    id: "r2",
    name: "Studio Halogen",
    claim: "Culture, content, and always-on social.",
    gap: "Volume presented as taste.",
    note: "",
  },
  {
    id: "r3",
    name: "Pale Circuit",
    claim: "AI-native performance creative.",
    gap: "The machine is the personality.",
    note: "",
  },
];

export const columns = [
  { id: "brief", label: "Brief" },
  { id: "orbit", label: "In orbit" },
  { id: "review", label: "Review" },
  { id: "released", label: "Released" },
] as const;
