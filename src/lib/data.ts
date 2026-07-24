import {
  Camera,
  Home,
  Film,
  Move3d,
  Plane,
  Box,
  Sparkles,
  ClipboardCheck,
  LayoutGrid,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type ModuleId =
  | 'photo'
  | 'staging'
  | 'video'
  | 'motion'
  | 'aerial'
  | 'reality3d'
  | 'marketing'
  | 'inspection'
  | 'media'

export interface ModuleDef {
  id: ModuleId
  name: string
  short: string
  description: string
  icon: LucideIcon
  accent: string
}

export const MODULES: ModuleDef[] = [
  {
    id: 'photo',
    name: 'AI Photo Studio',
    short: 'Fotografie',
    description: 'Inteligentná úprava fotografií nehnuteľností',
    icon: Camera,
    accent: 'from-brand-400 to-brand-600',
  },
  {
    id: 'staging',
    name: 'AI Home Design Studio',
    short: 'Virtual Staging',
    description: 'Virtuálne zariadenie a redesign interiéru',
    icon: Home,
    accent: 'from-emerald-400 to-emerald-600',
  },
  {
    id: 'video',
    name: 'AI Video Studio',
    short: 'Video',
    description: 'Profesionálne prezentačné videá z fotografií',
    icon: Film,
    accent: 'from-rose-400 to-rose-600',
  },
  {
    id: 'motion',
    name: 'AI Motion Studio',
    short: 'Animácie',
    description: 'Oživenie fotografií cinematickým pohybom kamery',
    icon: Move3d,
    accent: 'from-amber-400 to-amber-600',
  },
  {
    id: 'aerial',
    name: 'AI Aerial Studio',
    short: 'Dron',
    description: 'Letecké zábery, analýza pozemku a okolia',
    icon: Plane,
    accent: 'from-sky-400 to-sky-600',
  },
  {
    id: 'reality3d',
    name: 'AI 3D Reality Studio',
    short: '3D prehliadka',
    description: '3D model, virtuálna prehliadka, VR a AR',
    icon: Box,
    accent: 'from-violet-400 to-violet-600',
  },
  {
    id: 'marketing',
    name: 'AI Marketing Scenario',
    short: 'Kampaň',
    description: 'Kompletná marketingová kampaň jedným kliknutím',
    icon: Sparkles,
    accent: 'from-fuchsia-400 to-fuchsia-600',
  },
  {
    id: 'inspection',
    name: 'AI Smart Inspection',
    short: 'Obhliadky',
    description: 'Inteligentné spracovanie obhliadok nehnuteľností',
    icon: ClipboardCheck,
    accent: 'from-teal-400 to-teal-600',
  },
  {
    id: 'media',
    name: 'AI Media Studio',
    short: 'Editor médií',
    description: 'Centrálny hub pre všetky médiá nehnuteľnosti',
    icon: LayoutGrid,
    accent: 'from-indigo-400 to-indigo-600',
  },
]

export interface MediaAsset {
  id: string
  name: string
  type: 'photo' | 'video' | 'drone' | '360'
  url: string
  room?: string
  optimized?: boolean
  score?: number
  thumb: string
}

export interface PropertyListing {
  id: string
  title: string
  type: string
  area: number
  land: number
  rooms: number
  city: string
  price: string
  energyClass: string
  features: string[]
}

export const ROOM_TYPES = [
  'Exteriér',
  'Obývačka',
  'Kuchyňa',
  'Jedáleň',
  'Spálňa',
  'Detská izba',
  'Kúpeľňa',
  'WC',
  'Balkón',
  'Terasa',
  'Záhrada',
  'Pivnica',
  'Garáž',
  'Schodisko',
  'Predsieň',
] as const

export const PROPERTY_TYPES = [
  'Rodinný dom',
  'Byt',
  'Vila',
  'Apartmán',
  'Chata',
  'Pozemok',
  'Komerčný priestor',
] as const

export const STOCK_IMAGES = [
  'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/1648776/pexels-photo-1648776.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/271639/pexels-photo-271639.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/1571463/pexels-photo-1571463.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/1080724/pexels-photo-1080724.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/2029661/pexels-photo-2029661.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/2253870/pexels-photo-2253870.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/2462015/pexels-photo-2462015.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/323512/pexels-photo-323512.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/143883/pexels-photo-143883.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/2581922/pexels-photo-2581922.jpeg?auto=compress&cs=tinysrgb&w=900',
]

export const DRONE_IMAGES = [
  'https://images.pexels.com/photos/2104882/pexels-photo-2104882.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/1004584/pexels-photo-1004584.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/302769/pexels-photo-302769.jpeg?auto=compress&cs=tinysrgb&w=900',
]
