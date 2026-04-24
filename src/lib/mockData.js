// =============================================================
// Mock data — used by hooks when Supabase is not configured
// so the app is functional out of the box.
// Structure mirrors what the real Supabase views return.
// =============================================================

export const MOCK_STANDINGS = {
  winter: {
    d1: [
      { rank: 1, team: 'Mermaid B',          p: 8, w: 8, l: 0, fd: '+36', pts: 16, form: 'WWWWW', promo: true, mine: true },
      { rank: 2, team: 'Eastfield Hotel A',  p: 8, w: 7, l: 1, fd: '+12', pts: 14, form: 'WWLLW', promo: true },
      { rank: 3, team: 'Mermaid A',          p: 8, w: 6, l: 2, fd: '+28', pts: 12, form: 'WLWWW' },
      { rank: 4, team: 'Mother Shipton B',   p: 7, w: 6, l: 1, fd: '+19', pts: 12, form: 'WWWLW' },
      { rank: 5, team: 'Three Marines C',    p: 8, w: 4, l: 4, fd: '+6',  pts: 8,  form: 'LWWW-' },
      { rank: 6, team: 'Admiral Drake A',    p: 8, w: 4, l: 4, fd: '-6',  pts: 8,  form: 'WLLWL' },
      { rank: 7, team: 'Lord Chichester',    p: 8, w: 3, l: 5, fd: '-8',  pts: 6,  form: 'LWLLW', releg: true },
      { rank: 8, team: 'Harvest Home B',     p: 8, w: 3, l: 5, fd: '-12', pts: 6,  form: 'LLWWL', releg: true },
    ],
    d2: [
      { rank: 1, team: 'Shepherds Crook',    p: 8, w: 7, l: 1, fd: '+28', pts: 14, form: 'WWWWL', promo: true },
      { rank: 2, team: 'The Electric Arms',  p: 8, w: 6, l: 2, fd: '+18', pts: 12, form: 'WWLWW', promo: true },
      { rank: 3, team: 'Tap & Tankard',      p: 8, w: 6, l: 2, fd: '+14', pts: 12, form: 'WWWLL' },
      { rank: 4, team: 'Milton Arms B',      p: 8, w: 5, l: 3, fd: '+4',  pts: 10, form: 'WLWLW' },
      { rank: 5, team: 'Fratton Lion',       p: 8, w: 4, l: 4, fd: '+2',  pts: 8,  form: 'LLWWL' },
      { rank: 6, team: 'The Old Oak',        p: 8, w: 3, l: 5, fd: '-9',  pts: 6,  form: 'WLLWL' },
      { rank: 7, team: 'Copnor Tavern',      p: 8, w: 2, l: 6, fd: '-22', pts: 4,  form: 'LWLLL', releg: true },
      { rank: 8, team: 'The Stamshaw',       p: 8, w: 1, l: 7, fd: '-35', pts: 2,  form: 'LLLLW', releg: true },
    ],
    d3: [
      { rank: 1, team: 'Waverley B.C. A',    p: 7, w: 6, l: 1, fd: '+21', pts: 12, form: 'WWWWL', promo: true },
      { rank: 2, team: 'The Sovereign',      p: 7, w: 5, l: 2, fd: '+11', pts: 10, form: 'WLWWW', promo: true },
      { rank: 3, team: 'George & Dragon',    p: 7, w: 4, l: 3, fd: '+5',  pts: 8,  form: 'LWWLW' },
      { rank: 4, team: 'Southsea Castle',    p: 7, w: 4, l: 3, fd: '+2',  pts: 8,  form: 'WLWLL' },
      { rank: 5, team: 'Newcome Arms A',     p: 7, w: 3, l: 4, fd: '-3',  pts: 6,  form: 'WLLWL' },
      { rank: 6, team: 'Harvest Home A',     p: 7, w: 3, l: 4, fd: '-8',  pts: 6,  form: 'LWLWL' },
      { rank: 7, team: 'The Dockside',       p: 7, w: 2, l: 5, fd: '-14', pts: 4,  form: 'LLLWL', releg: true },
      { rank: 8, team: 'Cosham Crown',       p: 7, w: 1, l: 6, fd: '-14', pts: 2,  form: 'LLLWL', releg: true },
    ],
    d4: [
      { rank: 1, team: 'Kingston Cross',     p: 7, w: 7, l: 0, fd: '+30', pts: 14, form: 'WWWWW', promo: true },
      { rank: 2, team: 'The Anchor',         p: 7, w: 5, l: 2, fd: '+12', pts: 10, form: 'WWLWW', promo: true },
      { rank: 3, team: 'Portchester Arms',   p: 7, w: 4, l: 3, fd: '+6',  pts: 8,  form: 'WLWWL' },
      { rank: 4, team: 'The Wheelbarrow',    p: 7, w: 4, l: 3, fd: '+1',  pts: 8,  form: 'WWLLL' },
      { rank: 5, team: 'Buckland Arms',      p: 7, w: 3, l: 4, fd: '-5',  pts: 6,  form: 'LLWLW' },
      { rank: 6, team: 'The Leopold',        p: 7, w: 2, l: 5, fd: '-10', pts: 4,  form: 'LLWLL' },
      { rank: 7, team: 'Fort Cumberland',    p: 7, w: 2, l: 5, fd: '-14', pts: 4,  form: 'LWLLL', releg: true },
      { rank: 8, team: 'The Rudmore',        p: 7, w: 1, l: 6, fd: '-20', pts: 2,  form: 'LLLWL', releg: true },
    ],
    d5: [
      { rank: 1, team: 'Albert Tavern',       p: 6, w: 6, l: 0, fd: '+25', pts: 12, form: 'WWWWW', promo: true },
      { rank: 2, team: 'Bold Forester',       p: 6, w: 5, l: 1, fd: '+14', pts: 10, form: 'WWWLW', promo: true },
      { rank: 3, team: 'The Hogshead',        p: 6, w: 4, l: 2, fd: '+8',  pts: 8,  form: 'WLWWL' },
      { rank: 4, team: 'Eldon Arms',          p: 6, w: 3, l: 3, fd: '0',   pts: 6,  form: 'LWLWW' },
      { rank: 5, team: 'Gosport Ferry Inn',   p: 6, w: 2, l: 4, fd: '-7',  pts: 4,  form: 'LLWLL' },
      { rank: 6, team: 'The Crown Clanfield', p: 6, w: 1, l: 5, fd: '-18', pts: 2,  form: 'LLLWL', releg: true },
      { rank: 7, team: 'The Florence',        p: 6, w: 0, l: 6, fd: '-22', pts: 0,  form: 'LLLLL', releg: true },
    ],
  },
  summer: {
    d1: [
      { rank: 1, team: 'Mermaid B',        p: 5, w: 4, l: 1, fd: '+18', pts: 32, cup: 'Super Cup', mine: true },
      { rank: 2, team: 'Mother Shipton B', p: 5, w: 4, l: 1, fd: '+14', pts: 30, cup: 'Super Cup' },
      { rank: 3, team: 'Admiral Drake A',  p: 5, w: 3, l: 2, fd: '+5',  pts: 24, cup: 'Plate' },
      { rank: 4, team: 'Three Marines C',  p: 5, w: 2, l: 3, fd: '-2',  pts: 21, cup: 'Plate' },
      { rank: 5, team: 'Harvest Home A',   p: 5, w: 1, l: 4, fd: '-13', pts: 16, cup: 'Shield' },
      { rank: 6, team: 'Lord Chichester',  p: 5, w: 1, l: 4, fd: '-22', pts: 12, cup: 'Shield' },
    ],
    d2: [
      { rank: 1, team: 'Shepherds Crook',   p: 5, w: 5, l: 0, fd: '+22', pts: 34, cup: 'Super Cup' },
      { rank: 2, team: 'The Electric Arms', p: 5, w: 4, l: 1, fd: '+12', pts: 28, cup: 'Super Cup' },
      { rank: 3, team: 'Milton Arms B',     p: 5, w: 3, l: 2, fd: '+3',  pts: 24, cup: 'Plate' },
      { rank: 4, team: 'Tap & Tankard',     p: 5, w: 2, l: 3, fd: '-4',  pts: 20, cup: 'Plate' },
      { rank: 5, team: 'Fratton Lion',      p: 5, w: 1, l: 4, fd: '-12', pts: 14, cup: 'Shield' },
      { rank: 6, team: 'The Old Oak',       p: 5, w: 0, l: 5, fd: '-21', pts: 11, cup: 'Shield' },
    ],
    d3: [
      { rank: 1, team: 'Waverley B.C. A',  p: 5, w: 4, l: 1, fd: '+16', pts: 30, cup: 'Super Cup' },
      { rank: 2, team: 'The Sovereign',    p: 5, w: 4, l: 1, fd: '+11', pts: 28, cup: 'Super Cup' },
      { rank: 3, team: 'George & Dragon',  p: 5, w: 3, l: 2, fd: '+4',  pts: 24, cup: 'Plate' },
      { rank: 4, team: 'Southsea Castle',  p: 5, w: 2, l: 3, fd: '-2',  pts: 20, cup: 'Plate' },
      { rank: 5, team: 'The Dockside',     p: 5, w: 1, l: 4, fd: '-10', pts: 15, cup: 'Shield' },
      { rank: 6, team: 'Cosham Crown',     p: 5, w: 1, l: 4, fd: '-19', pts: 13, cup: 'Shield' },
    ],
    d4: [
      { rank: 1, team: 'Kingston Cross',   p: 5, w: 5, l: 0, fd: '+24', pts: 34, cup: 'Super Cup' },
      { rank: 2, team: 'The Anchor',       p: 5, w: 3, l: 2, fd: '+6',  pts: 26, cup: 'Super Cup' },
      { rank: 3, team: 'Portchester Arms', p: 5, w: 3, l: 2, fd: '+2',  pts: 23, cup: 'Plate' },
      { rank: 4, team: 'The Wheelbarrow',  p: 5, w: 2, l: 3, fd: '-4',  pts: 19, cup: 'Plate' },
      { rank: 5, team: 'Buckland Arms',    p: 5, w: 1, l: 4, fd: '-11', pts: 14, cup: 'Shield' },
      { rank: 6, team: 'Fort Cumberland',  p: 5, w: 1, l: 4, fd: '-17', pts: 13, cup: 'Shield' },
    ],
    d5: [
      { rank: 1, team: 'Albert Tavern',     p: 5, w: 5, l: 0, fd: '+20', pts: 33, cup: 'Super Cup' },
      { rank: 2, team: 'Bold Forester',     p: 5, w: 4, l: 1, fd: '+10', pts: 28, cup: 'Super Cup' },
      { rank: 3, team: 'The Hogshead',      p: 5, w: 3, l: 2, fd: '+3',  pts: 24, cup: 'Plate' },
      { rank: 4, team: 'Eldon Arms',        p: 5, w: 2, l: 3, fd: '-3',  pts: 20, cup: 'Plate' },
      { rank: 5, team: 'Gosport Ferry Inn', p: 5, w: 1, l: 4, fd: '-12', pts: 14, cup: 'Shield' },
      { rank: 6, team: 'The Florence',      p: 5, w: 0, l: 5, fd: '-18', pts: 10, cup: 'Shield' },
    ],
  },
};

export const MOCK_FIXTURES = [
  { day: 'WED', date: '29', month: 'Apr', home: 'Harvest Home A',       away: 'Harvest Home B',     tag: 'D1',   time: '19:30', venue: 'home venue' },
  { day: 'WED', date: '29', month: 'Apr', home: 'Waverley B.C. A',      away: 'Eastfield Hotel A',  tag: 'D1',   time: '19:30', venue: 'home venue' },
  { day: 'MON', date: '27', month: 'Apr', home: 'Ladies Singles Final', away: '',                   tag: 'Comp', time: '19:30', venue: 'home venue' },
  { day: 'THU', date: '01', month: 'May', home: 'Mermaid B',            away: 'Mermaid A',          tag: 'D1',   time: '20:00', venue: 'home venue' },
];

export const MOCK_POSTPONED = { week: 'Week 2', home: 'Mother Shipton B', away: 'Newcome Arms A' };

export const MOCK_PLAYER_LEADERS = [
  { rank: 1, initials: 'DW', name: 'D. Whitcombe', team: 'Mermaid B',         frames: '7/8', pct: 88 },
  { rank: 2, initials: 'SK', name: 'S. Kerrigan',  team: 'Eastfield Hotel A', frames: '7/8', pct: 88 },
  { rank: 3, initials: 'MA', name: 'M. Albright',  team: 'Mermaid A',         frames: '6/8', pct: 75 },
  { rank: 4, initials: 'LP', name: 'L. Parfitt',   team: 'Mother Shipton B',  frames: '5/7', pct: 71 },
  { rank: 5, initials: 'JF', name: 'J. Fenning',   team: 'Admiral Drake A',   frames: '5/8', pct: 63 },
  { rank: 6, initials: 'RB', name: 'R. Barnett',   team: 'Three Marines C',   frames: '4/7', pct: 57 },
  { rank: 7, initials: 'TC', name: 'T. Crowley',   team: 'Lord Chichester',   frames: '4/8', pct: 50 },
];

export const MOCK_LIVE_MATCHES = [
  { home: 'Mermaid B',        homeScore: 3, away: 'Eastfield Hotel A', awayScore: 2, frames: ['H','H','A','H','A','live'], status: 'FRAME 6 — ON THE BLACK' },
  { home: 'Mother Shipton B', homeScore: 4, away: 'Harvest Home A',    awayScore: 1, frames: ['H','H','A','H','H'],        status: 'FRAME 5' },
  { home: 'Three Marines C',  homeScore: 2, away: 'Admiral Drake A',   awayScore: 2, frames: ['H','A','H','A'],             status: 'FRAME 4' },
];

export const MOCK_VENUES = [
  { name: 'Mermaid',          address: 'Southsea',   tables: 2, teams: ['Mermaid A', 'Mermaid B'] },
  { name: 'Eastfield Hotel',  address: 'Eastney',    tables: 1, teams: ['Eastfield Hotel A'] },
  { name: 'Mother Shipton',   address: 'North End',  tables: 2, teams: ['Mother Shipton A', 'Mother Shipton B'] },
  { name: 'Three Marines',    address: 'Gosport',    tables: 1, teams: ['Three Marines C'] },
  { name: 'Admiral Drake',    address: 'Copnor',     tables: 1, teams: ['Admiral Drake A'] },
  { name: 'Lord Chichester',  address: 'Fratton',    tables: 1, teams: ['Lord Chichester'] },
  { name: 'Harvest Home',     address: 'Landport',   tables: 2, teams: ['Harvest Home A', 'Harvest Home B'] },
  { name: 'Waverley B.C.',    address: 'Southsea',   tables: 1, teams: ['Waverley B.C. A'] },
];

export const MOCK_RESULTS = [
  { date: '22 Apr', home: 'Mermaid B',        hs: 6, as: 3, away: 'Lord Chichester',   division: 'D1' },
  { date: '22 Apr', home: 'Admiral Drake A',  hs: 4, as: 5, away: 'Mother Shipton B',  division: 'D1' },
  { date: '22 Apr', home: 'Three Marines C',  hs: 7, as: 2, away: 'Harvest Home B',    division: 'D1' },
  { date: '15 Apr', home: 'Eastfield Hotel A',hs: 6, as: 3, away: 'Mermaid A',         division: 'D1' },
  { date: '15 Apr', home: 'Shepherds Crook',  hs: 7, as: 2, away: 'The Stamshaw',      division: 'D2' },
];

export const MOCK_COMPETITIONS = [
  { name: 'Ladies Singles Cup',   type: 'Individuals', stage: 'Final', date: '27 Apr', entrants: 16, venue: 'Mermaid' },
  { name: 'Team Cup',             type: 'Teams',       stage: 'Open',  date: 'May',    entrants: 36, venue: 'TBC' },
  { name: 'Doubles Championship', type: 'Individuals', stage: 'Open',  date: 'Jun',    entrants: 0,  venue: 'TBC' },
];
