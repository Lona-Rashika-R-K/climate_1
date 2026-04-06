import {
  BrainCircuit,
  Layers,
  CheckCircle2,
  HelpCircle,
  Puzzle,
  FileQuestion,
  Image,
  Shuffle,
  Timer,
  CloudCog,
  Droplet,
  Footprints,
  ShieldAlert,
  Heart,
  Landmark,
  Gamepad2,
  Waves,
  Trees,
  FlaskConical,
  Grid3x3,
  Zap,
  Fish,
  Route,
  Microscope,
  Bug,
  WavesIcon,
  ScanLine,
  Trash2,
  Activity,
  Droplets,
  Factory,
  Leaf,
} from 'lucide-react';

export type Game = {
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  isAvailable: boolean;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  time: string;
  points: number;
  iconBgColor?: string;
  iconColor?: string;
  hideIconInCard?: boolean;
};

export const environmentalGames: Game[] = [
  {
    title: 'Clean Earth',
    description: 'Use WASD to navigate and collect waste without hitting obstacles.',
    href: '/games/clean-the-earth',
    icon: Activity,
    isAvailable: true,
    difficulty: 'Medium',
    time: 'Arcade',
    points: 120,
    iconBgColor: 'bg-blue-100 dark:bg-blue-900/50',
    iconColor: 'text-blue-500 dark:text-blue-400',
  },
  {
    title: 'Water Saver',
    description: 'A grid-based challenge where you fix leaking tiles before the tank empties.',
    href: '/games/water-saver',
    icon: Droplets,
    isAvailable: true,
    difficulty: 'Medium',
    time: '3M',
    points: 80,
    iconBgColor: 'bg-cyan-100 dark:bg-cyan-900/50',
    iconColor: 'text-cyan-500 dark:text-cyan-400',
  },
  {
    title: 'Save the Forest',
    description: 'Navigate the forest using WASD, collect resources, and dodge dangerous fires.',
    href: '/games/save-the-forest',
    icon: Trees,
    isAvailable: true,
    difficulty: 'Hard',
    time: 'Arcade',
    points: 200,
    iconBgColor: 'bg-green-100 dark:bg-green-900/50',
    iconColor: 'text-green-500 dark:text-green-400',
  },
];

export const arcadeGames: Game[] = [
  {
    title: 'Eco Runner',
    description: 'Dodge pollution and collect recyclables in this fast-paced infinity runner.',
    href: '/games/eco-runner',
    icon: Gamepad2,
    isAvailable: true,
    difficulty: 'Medium',
    time: 'Arcade',
    points: 10,
    iconBgColor: 'bg-indigo-100 dark:bg-indigo-900/50',
    iconColor: 'text-indigo-500 dark:text-indigo-400',
  }
];

export const logicGames: Game[] = [
  {
    title: 'Waste Sorter Pro',
    description: 'Items fly down a conveyor belt. Logically categorize each into Toxic, E-Waste, Compost, or Recycling before time runs out.',
    href: '/games/waste-sorter',
    icon: FlaskConical,
    isAvailable: true,
    difficulty: 'Medium',
    time: '10M+',
    points: 120,
    iconBgColor: 'bg-yellow-100 dark:bg-yellow-900/50',
    iconColor: 'text-yellow-600 dark:text-yellow-400',
  },
  {
    title: 'Carbon Footprint Quiz',
    description: 'An interactive quiz with instant feedback and suggestions to reduce your footprint.',
    href: '/games/carbon-quiz',
    icon: HelpCircle,
    isAvailable: true,
    difficulty: 'Easy',
    time: '5M',
    points: 150,
    iconBgColor: 'bg-orange-100 dark:bg-orange-900/50',
    iconColor: 'text-orange-500 dark:text-orange-400',
  },
];
