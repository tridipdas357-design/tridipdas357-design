import type { SignalAspect, StationLine } from '../types/github';

export const ASSETS = {
  heroStationNight: '/src/assets/images/hero_station_night_1797708232946.jpg',
  engineRoomBrass: '/src/assets/images/engine_room_brass_1797708233252.jpg',
  tunnelDepartureNight: '/src/assets/images/tunnel_departure_night_1797708232500.jpg',
} as const;

export interface JourneyStation {
  id: string;
  code: string;
  number: string;
  title: string;
  subtitle: string;
  period: string;
  elevation: string;
  description: string;
  highlights: string[];
  status: 'departed' | 'current' | 'upcoming';
  /** SVG schematic coordinate on 1000x340 route canvas */
  x: number;
  y: number;
  labelPos: 'top' | 'bottom';
}

export const PROFILE_CONFIG = {
  githubUsername: 'tridipdas357-design',
  trainNumber: '357',
  trainName: 'The Contribution Express',
  driverName: 'Tridip Das',
  destination: 'Software Engineer',
  originCode: 'TRD',
  destinationCode: 'SWE',
  tagline:
    'Every commit is a mile. Every day is a station. Every contribution keeps the train moving.',
  defaultSignal: 'green' as SignalAspect,
  defaultStatusNote: 'Shipping full-stack projects and staying consistent on the daily track.',
  links: {
    github: 'https://github.com/tridipdas357-design',
    linkedin: 'https://www.linkedin.com',
    email: 'mailto:tridipdas357@gmail.com',
    portfolio: '#top',
  },
} as const;

export const SIGNAL_META: Record<
  SignalAspect,
  { label: string; headline: string; statusText: string; color: string; glow: string; desc: string }
> = {
  green: {
    label: 'Green',
    headline: 'Actively coding',
    statusText: 'ON THE TRACK',
    color: '#3FB584',
    glow: 'rgba(63, 181, 132, 0.55)',
    desc: 'Clear mainline ahead. Shipping commits, refining features, and building real software daily.',
  },
  yellow: {
    label: 'Yellow',
    headline: 'Learning something new',
    statusText: 'PROCEED WITH CURIOSITY',
    color: '#F0BE59',
    glow: 'rgba(240, 190, 89, 0.55)',
    desc: 'Switching tracks into deeper systems, design patterns, and new engineering concepts.',
  },
  red: {
    label: 'Red',
    headline: 'Taking a break',
    statusText: 'AT THE PLATFORM',
    color: '#C93B3B',
    glow: 'rgba(201, 59, 59, 0.55)',
    desc: 'Refueling boilers at the depot. Stepping back to recharge before the next express run.',
  },
};

export const STATION_LINES: Array<{ key: 'ALL' | StationLine; label: string; shortCode: string; accent: string }> = [
  { key: 'ALL', label: 'All Lines', shortCode: 'ALL', accent: '#D9A441' },
  { key: 'FULL STACK EXPRESS', label: 'Full Stack Express', shortCode: 'FSE', accent: '#3FB584' },
  { key: 'DSA LOCAL', label: 'DSA Local', shortCode: 'DSA', accent: '#F0BE59' },
  { key: 'OPEN SOURCE LINE', label: 'Open Source Line', shortCode: 'OSL', accent: '#79B4C9' },
  { key: 'EXPERIMENTAL ROUTE', label: 'Experimental Route', shortCode: 'EXP', accent: '#C97B58' },
];

export const JOURNEY_STATIONS: JourneyStation[] = [
  {
    id: 'beginning',
    code: 'BEG',
    number: 'Station 01',
    title: 'The Beginning',
    subtitle: 'Curiosity Sparks the Boiler',
    period: 'Stop 01',
    elevation: 'KM 000',
    description:
      'Discovering how the web works under the hood and realizing code can turn ideas into real, interactive instruments.',
    highlights: ['First dev environment setup', 'Understanding HTML & logic', 'Committed to the long route'],
    status: 'departed',
    x: 80,
    y: 230,
    labelPos: 'top',
  },
  {
    id: 'first-lines',
    code: 'FLC',
    number: 'Station 02',
    title: 'First Lines of Code',
    subtitle: 'Laying the First Rails',
    period: 'Stop 02',
    elevation: 'KM 120',
    description:
      'Building fundamentals across programming logic, styling layouts, and interactive browser scripts one file at a time.',
    highlights: ['HTML, CSS & JavaScript core', 'Responsive layout craft', 'First public GitHub pushes'],
    status: 'departed',
    x: 225,
    y: 120,
    labelPos: 'bottom',
  },
  {
    id: 'dsa-express',
    code: 'DSA',
    number: 'Station 03',
    title: 'DSA Express',
    subtitle: 'Sharpening Algorithmic Instincts',
    period: 'Stop 03',
    elevation: 'KM 285',
    description:
      'Daily discipline through arrays, trees, graphs, recursion, and dynamic programming to think clearly about performance.',
    highlights: ['Structured problem solving', 'Time & space trade-offs', 'Consistent daily commits'],
    status: 'departed',
    x: 375,
    y: 240,
    labelPos: 'top',
  },
  {
    id: 'fullstack-junction',
    code: 'FSJ',
    number: 'Station 04',
    title: 'Full Stack Junction',
    subtitle: 'Connecting Client & Server',
    period: 'Stop 04',
    elevation: 'KM 460',
    description:
      'Shipping complete end-to-end applications with modern React, TypeScript, REST APIs, databases, and thoughtful UI systems.',
    highlights: ['React & TypeScript interfaces', 'Node/Express backend APIs', 'Clean architecture habits'],
    status: 'current',
    x: 530,
    y: 118,
    labelPos: 'bottom',
  },
  {
    id: 'open-source',
    code: 'OSL',
    number: 'Station 05',
    title: 'Open Source Central',
    subtitle: 'Collaborating Across Tracks',
    period: 'Stop 05',
    elevation: 'KM 640',
    description:
      'Contributing clean pull requests, learning from real codebases, documenting projects well, and sharing tools openly.',
    highlights: ['Readable Git histories', 'Issue triage & PR reviews', 'Community-driven learning'],
    status: 'upcoming',
    x: 685,
    y: 232,
    labelPos: 'top',
  },
  {
    id: 'internship-terminal',
    code: 'INT',
    number: 'Station 06',
    title: 'Internship Terminal',
    subtitle: 'Production Railways',
    period: 'Stop 06',
    elevation: 'KM 820',
    description:
      'Applying engineering craft inside a real team—reviewing production PRs, measuring reliability, and shipping features to users.',
    highlights: ['Team engineering workflows', 'Testing & deployment discipline', 'Mentorship & ownership'],
    status: 'upcoming',
    x: 815,
    y: 128,
    labelPos: 'bottom',
  },
  {
    id: 'software-engineer',
    code: 'SWE',
    number: 'Final Destination',
    title: 'Software Engineer',
    subtitle: 'The Horizon Ahead',
    period: 'Terminus',
    elevation: 'KM 1000',
    description:
      'Building durable, human-centered systems at scale while never stopping the curiosity that started the locomotive.',
    highlights: ['Systems thinking at scale', 'Reliable, accessible products', 'Continuous craft & growth'],
    status: 'upcoming',
    x: 930,
    y: 192,
    labelPos: 'top',
  },
];
