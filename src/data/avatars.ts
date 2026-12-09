export type AvatarCategory = 'Cyber' | 'Shadow' | 'Royal' | 'Anime' | 'Knight';

export type AvatarMotif =
  | 'cyber-samurai'
  | 'hooded-tactician'
  | 'golden-knight'
  | 'emerald-king'
  | 'shadow-assassin'
  | 'neon-visor'
  | 'royal-crown'
  | 'anime-master'
  | 'crimson-queen'
  | 'obsidian-rook'
  | 'frost-bishop'
  | 'phoenix-blade'
  | 'cyber-wolf'
  | 'apex-shogun'
  | 'bot-ronin'
  | 'bot-blaze'
  | 'bot-viper'
  | 'bot-nova'
  | 'bot-magnusx'
  | 'bot-gmzero';

export interface AvatarDef {
  id: string;
  name: string;
  callsign: string;
  category: AvatarCategory;
  bgFrom: string;
  bgTo: string;
  accent: string;
  secondary: string;
  motif: AvatarMotif;
  variant: number;
}

// 30 Brand-New Cool Custom SVG User Avatars
export const AVATARS: AvatarDef[] = [
  { id: 'av-01', name: 'Emerald King', callsign: 'Sovereign', category: 'Royal', bgFrom: '#1B3B24', bgTo: '#0B170F', accent: '#81B64C', secondary: '#FDE68A', motif: 'emerald-king', variant: 0 },
  { id: 'av-02', name: 'Cyber Samurai', callsign: 'Kensei-01', category: 'Cyber', bgFrom: '#152A38', bgTo: '#091219', accent: '#38BDF8', secondary: '#F43F5E', motif: 'cyber-samurai', variant: 0 },
  { id: 'av-03', name: 'Hooded Tactician', callsign: 'Phantom', category: 'Shadow', bgFrom: '#23202A', bgTo: '#110F15', accent: '#A78BFA', secondary: '#E5E7EB', motif: 'hooded-tactician', variant: 0 },
  { id: 'av-04', name: 'Golden Knight', callsign: 'Vanguard', category: 'Knight', bgFrom: '#3B2B14', bgTo: '#1A1208', accent: '#FBBF24', secondary: '#FEF3C7', motif: 'golden-knight', variant: 0 },
  { id: 'av-05', name: 'Shadow Assassin', callsign: 'Nightfall', category: 'Shadow', bgFrom: '#2A181D', bgTo: '#120A0C', accent: '#FB7185', secondary: '#E2E8F0', motif: 'shadow-assassin', variant: 0 },
  { id: 'av-06', name: 'Neon Visor', callsign: 'Pulse-X', category: 'Cyber', bgFrom: '#12292E', bgTo: '#081316', accent: '#22D3EE', secondary: '#A3E635', motif: 'neon-visor', variant: 0 },
  { id: 'av-07', name: 'Royal Crown', callsign: 'Monarch', category: 'Royal', bgFrom: '#3E2D12', bgTo: '#1B1307', accent: '#FACC15', secondary: '#FFFBEB', motif: 'royal-crown', variant: 0 },
  { id: 'av-08', name: 'Kuro Strategist', callsign: 'Prodigy', category: 'Anime', bgFrom: '#242D40', bgTo: '#101520', accent: '#60A5FA', secondary: '#F8FAFC', motif: 'anime-master', variant: 0 },
  { id: 'av-09', name: 'Crimson Queen', callsign: 'Empress', category: 'Royal', bgFrom: '#451822', bgTo: '#1F0A0F', accent: '#F43F5E', secondary: '#FDE68A', motif: 'crimson-queen', variant: 0 },
  { id: 'av-10', name: 'Obsidian Rook', callsign: 'Citadel', category: 'Knight', bgFrom: '#292D33', bgTo: '#131518', accent: '#94A3B8', secondary: '#81B64C', motif: 'obsidian-rook', variant: 0 },
  { id: 'av-11', name: 'Frost Bishop', callsign: 'Glacier', category: 'Knight', bgFrom: '#172C42', bgTo: '#0B1622', accent: '#7DD3FC', secondary: '#F0F9FF', motif: 'frost-bishop', variant: 0 },
  { id: 'av-12', name: 'Phoenix Blade', callsign: 'Solaris', category: 'Anime', bgFrom: '#472115', bgTo: '#210E08', accent: '#FB923C', secondary: '#FEF08A', motif: 'phoenix-blade', variant: 0 },
  { id: 'av-13', name: 'Cyber Wolf', callsign: 'Alpha', category: 'Cyber', bgFrom: '#1D2B24', bgTo: '#0D1410', accent: '#4ADE80', secondary: '#E2E8F0', motif: 'cyber-wolf', variant: 0 },
  { id: 'av-14', name: 'Apex Shogun', callsign: 'Daimyo', category: 'Anime', bgFrom: '#331E2E', bgTo: '#170D15', accent: '#E879F9', secondary: '#FDE68A', motif: 'apex-shogun', variant: 0 },
  { id: 'av-15', name: 'Verdant Knight', callsign: 'Paladin', category: 'Knight', bgFrom: '#1E351B', bgTo: '#0D190C', accent: '#98CE5E', secondary: '#EBECD0', motif: 'golden-knight', variant: 1 },
  { id: 'av-16', name: 'Spectre Hood', callsign: 'Mirage', category: 'Shadow', bgFrom: '#1B2733', bgTo: '#0C1218', accent: '#38BDF8', secondary: '#F1F5F9', motif: 'hooded-tactician', variant: 1 },
  { id: 'av-17', name: 'Mecha Ronin', callsign: 'Zero-K', category: 'Cyber', bgFrom: '#2E1E38', bgTo: '#150D1A', accent: '#C084FC', secondary: '#22D3EE', motif: 'cyber-samurai', variant: 1 },
  { id: 'av-18', name: 'Sovereign Gold', callsign: 'Aurelius', category: 'Royal', bgFrom: '#3B2F16', bgTo: '#1A1409', accent: '#F59E0B', secondary: '#FEF08A', motif: 'emerald-king', variant: 1 },
  { id: 'av-19', name: 'Cobalt Visor', callsign: 'Vector', category: 'Cyber', bgFrom: '#162544', bgTo: '#0A1121', accent: '#60A5FA', secondary: '#34D399', motif: 'neon-visor', variant: 1 },
  { id: 'av-20', name: 'Sora Tactician', callsign: 'Ace', category: 'Anime', bgFrom: '#3B222C', bgTo: '#1A0E13', accent: '#FB7185', secondary: '#FEF3C7', motif: 'anime-master', variant: 1 },
  { id: 'av-21', name: 'Midnight Blade', callsign: 'Eclipse', category: 'Shadow', bgFrom: '#1D1F27', bgTo: '#0C0D11', accent: '#FBBF24', secondary: '#CBD5E1', motif: 'shadow-assassin', variant: 1 },
  { id: 'av-22', name: 'Jade Empress', callsign: 'Dynasty', category: 'Royal', bgFrom: '#13352B', bgTo: '#081914', accent: '#34D399', secondary: '#FDE68A', motif: 'crimson-queen', variant: 1 },
  { id: 'av-23', name: 'Imperial Crest', callsign: 'Grand', category: 'Royal', bgFrom: '#38222B', bgTo: '#190E13', accent: '#F472B6', secondary: '#FDE047', motif: 'royal-crown', variant: 1 },
  { id: 'av-24', name: 'Iron Fortress', callsign: 'Bastion', category: 'Knight', bgFrom: '#2E261E', bgTo: '#14100D', accent: '#E5A95E', secondary: '#EBECD0', motif: 'obsidian-rook', variant: 1 },
  { id: 'av-25', name: 'Arcane Bishop', callsign: 'Oracle', category: 'Shadow', bgFrom: '#271E3E', bgTo: '#110D1C', accent: '#A78BFA', secondary: '#DDD6FE', motif: 'frost-bishop', variant: 1 },
  { id: 'av-26', name: 'Ember Phoenix', callsign: 'Ignite', category: 'Anime', bgFrom: '#421A1B', bgTo: '#1C0A0B', accent: '#EF4444', secondary: '#FDE047', motif: 'phoenix-blade', variant: 1 },
  { id: 'av-27', name: 'Timber Wolf', callsign: 'Hunter', category: 'Shadow', bgFrom: '#33281E', bgTo: '#17120D', accent: '#F59E0B', secondary: '#F5EFE6', motif: 'cyber-wolf', variant: 1 },
  { id: 'av-28', name: 'Crimson Shogun', callsign: 'Takeda', category: 'Anime', bgFrom: '#361B1B', bgTo: '#170B0B', accent: '#F87171', secondary: '#F8FAFC', motif: 'apex-shogun', variant: 1 },
  { id: 'av-29', name: 'Titanium Knight', callsign: 'Steel', category: 'Knight', bgFrom: '#202B36', bgTo: '#0E141A', accent: '#93C5FD', secondary: '#81B64C', motif: 'golden-knight', variant: 2 },
  { id: 'av-30', name: 'Zenith Master', callsign: 'Zenith', category: 'Cyber', bgFrom: '#183329', bgTo: '#0A1712', accent: '#81B64C', secondary: '#38BDF8', motif: 'neon-visor', variant: 2 },
];

// Dedicated Custom Bot Portraits for the 6 Chess Personalities
export const BOT_AVATARS: Record<string, AvatarDef> = {
  'bot-ronin': {
    id: 'bot-ronin',
    name: 'Rookie Ronin',
    callsign: '400',
    category: 'Anime',
    bgFrom: '#2B3626',
    bgTo: '#141A12',
    accent: '#A3E635',
    secondary: '#FDE68A',
    motif: 'bot-ronin',
    variant: 0,
  },
  'bot-blaze': {
    id: 'bot-blaze',
    name: 'Blaze',
    callsign: '800',
    category: 'Anime',
    bgFrom: '#4A1F14',
    bgTo: '#210C07',
    accent: '#F97316',
    secondary: '#FDE047',
    motif: 'bot-blaze',
    variant: 0,
  },
  'bot-viper': {
    id: 'bot-viper',
    name: 'Viper',
    callsign: '1200',
    category: 'Shadow',
    bgFrom: '#16352B',
    bgTo: '#091712',
    accent: '#34D399',
    secondary: '#FDE047',
    motif: 'bot-viper',
    variant: 0,
  },
  'bot-nova': {
    id: 'bot-nova',
    name: 'Nova',
    callsign: '1500',
    category: 'Cyber',
    bgFrom: '#162845',
    bgTo: '#091120',
    accent: '#38BDF8',
    secondary: '#E0F2FE',
    motif: 'bot-nova',
    variant: 0,
  },
  'bot-magnusx': {
    id: 'bot-magnusx',
    name: 'Magnus X',
    callsign: '1850',
    category: 'Royal',
    bgFrom: '#362717',
    bgTo: '#171009',
    accent: '#FBBF24',
    secondary: '#F8FAFC',
    motif: 'bot-magnusx',
    variant: 0,
  },
  'bot-gmzero': {
    id: 'bot-gmzero',
    name: 'Grandmaster Zero',
    callsign: '2200',
    category: 'Cyber',
    bgFrom: '#2A182E',
    bgTo: '#100813',
    accent: '#F43F5E',
    secondary: '#FFFFFF',
    motif: 'bot-gmzero',
    variant: 0,
  },
};

export function getAvatarById(id: string): AvatarDef {
  if (BOT_AVATARS[id]) return BOT_AVATARS[id];
  return AVATARS.find((a) => a.id === id) || AVATARS[0];
}
