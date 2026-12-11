/* ===========================================================================
   RESCUE GARAGE CATALOG - lightweight 2D wall variants and decorations.
   ---------------------------------------------------------------------------
   Learners spend coins earned from Community Missions to unlock wall styles
   and 2D decorative pieces layered over the garage preview scene.
   =========================================================================== */

export interface GarageWall {
  id: string
  name: string
  description: string
  cost: number
  image: string
  swatch: string
  /** True when the backdrop is a full furnished room theme rather than an empty cutaway wall. */
  furnished?: boolean
  /** Custom pup anchor inside the 16:10 preview frame. */
  pupPlacement?: {
    left: string
    bottom: string
    width: string
  }
}

export interface GaragePlacement {
  left: string
  top: string
  width: string
  zIndex: number
}

export interface GarageItem {
  id: string
  name: string
  description: string
  cost: number
  image: string
  /** Percentage anchor inside the 16:10 garage preview frame. */
  placement: GaragePlacement
  /** Optional wall-specific placement overrides so items sit naturally on every theme. */
  wallPlacements?: Partial<Record<string, GaragePlacement>>
}

export const GARAGE_WALLS: readonly GarageWall[] = [
  {
    id: 'cream',
    name: 'Sunny Cream Wall',
    description: 'The warm starter rescue station wall.',
    cost: 0,
    image: '/assets/quest/garage-wall-cream.webp',
    swatch: '#FFF3D6',
  },
  {
    id: 'blue',
    name: 'Sky Blue Wall',
    description: 'Fresh painted blue panels for bright mission mornings.',
    cost: 60,
    image: '/assets/quest/garage-wall-blue.webp',
    swatch: '#2FA4E7',
  },
  {
    id: 'brick',
    name: 'Red Brick Wall',
    description: 'Sturdy warm brick finish for veteran Junior Reporters.',
    cost: 100,
    image: '/assets/quest/garage-wall-brick.webp',
    swatch: '#E06D3B',
  },
  {
    id: 'wood',
    name: 'Honey-Wood Workshop',
    description: 'Warm timber rescue workshop stocked with tools, shelves, and sunny twin windows.',
    cost: 130,
    image: '/assets/quest/garage-wall-wood.webp',
    swatch: '#E58E35',
    furnished: true,
    pupPlacement: { left: '43%', bottom: '7%', width: '16%' },
  },
  {
    id: 'mint',
    name: 'Mint Wainscot Workshop',
    description: 'Fresh seafoam-mint wainscoting with a bright garden window and tidy gear racks.',
    cost: 150,
    image: '/assets/quest/garage-wall-mint.webp',
    swatch: '#2BB5A0',
    furnished: true,
    pupPlacement: { left: '43%', bottom: '7%', width: '16%' },
  },
  {
    id: 'studio',
    name: 'Junior Reporter Studio',
    description: 'Broadcast newsdesk with a mission corkboard, camera tripod, and golden star trophy.',
    cost: 200,
    image: '/assets/quest/garage-wall-studio.webp',
    swatch: '#3B7DDD',
    furnished: true,
    pupPlacement: { left: '42%', bottom: '36%', width: '15%' },
  },
] as const

export const GARAGE_ITEMS: readonly GarageItem[] = [
  {
    id: 'plant',
    name: 'Potted Leafy Plant',
    description: 'Adds fresh Barangay Quezon greenery inside the station.',
    cost: 30,
    image: '/assets/quest/garage-item-plant.webp',
    placement: { left: '24%', top: '49%', width: '16%', zIndex: 12 },
    wallPlacements: {
      wood: { left: '31%', top: '56%', width: '13%', zIndex: 12 },
      mint: { left: '30%', top: '55%', width: '13%', zIndex: 12 },
      studio: { left: '84%', top: '55%', width: '14%', zIndex: 13 },
    },
  },
  {
    id: 'box',
    name: 'Blue Supply Crate',
    description: 'Keeps field notebooks and rescue gear tidy.',
    cost: 40,
    image: '/assets/quest/garage-item-box.webp',
    placement: { left: '12%', top: '60%', width: '17%', zIndex: 13 },
    wallPlacements: {
      wood: { left: '21%', top: '69%', width: '15%', zIndex: 13 },
      mint: { left: '22%', top: '68%', width: '15%', zIndex: 13 },
      studio: { left: '4%', top: '69%', width: '15%', zIndex: 13 },
    },
  },
  {
    id: 'pennant',
    name: 'Golden Pennant Flag',
    description: 'A cheerful banner celebrating completed missions.',
    cost: 40,
    image: '/assets/quest/garage-item-pennant.webp',
    placement: { left: '43%', top: '41%', width: '13%', zIndex: 11 },
    wallPlacements: {
      wood: { left: '39%', top: '20%', width: '12%', zIndex: 11 },
      mint: { left: '63%', top: '23%', width: '12%', zIndex: 11 },
      studio: { left: '21%', top: '20%', width: '12%', zIndex: 11 },
    },
  },
  {
    id: 'lamp',
    name: 'Warm Hanging Lamp',
    description: 'Brightens up the reading desk for evening study.',
    cost: 50,
    image: '/assets/quest/garage-item-lamp.webp',
    placement: { left: '44%', top: '12%', width: '13%', zIndex: 14 },
    wallPlacements: {
      wood: { left: '43.5%', top: '3%', width: '13%', zIndex: 14 },
      mint: { left: '43.5%', top: '2%', width: '13%', zIndex: 14 },
      studio: { left: '44%', top: '2%', width: '12%', zIndex: 14 },
    },
  },
  {
    id: 'shelf',
    name: 'Book & Plant Shelf',
    description: 'Holds storybooks and field guides right on the wall.',
    cost: 60,
    image: '/assets/quest/garage-item-shelf.webp',
    placement: { left: '63%', top: '50%', width: '21%', zIndex: 11 },
    wallPlacements: {
      wood: { left: '66%', top: '33%', width: '19%', zIndex: 12 },
      mint: { left: '66%', top: '44%', width: '18%', zIndex: 11 },
      studio: { left: '67%', top: '18%', width: '18%', zIndex: 11 },
    },
  },
  {
    id: 'mat',
    name: 'Blue Welcome Mat',
    description: 'A cozy spot for your pup helper to rest.',
    cost: 45,
    image: '/assets/quest/garage-item-mat.webp',
    placement: { left: '34%', top: '76%', width: '32%', zIndex: 10 },
    wallPlacements: {
      wood: { left: '35%', top: '80%', width: '30%', zIndex: 10 },
      mint: { left: '35%', top: '80%', width: '30%', zIndex: 10 },
      studio: { left: '35%', top: '88%', width: '30%', zIndex: 10 },
    },
  },
  {
    id: 'board',
    name: 'Mission Corkboard',
    description: 'Pins up field snapshots and clues from across Barangay Quezon.',
    cost: 55,
    image: '/assets/quest/garage-item-board.webp',
    placement: { left: '38%', top: '34%', width: '24%', zIndex: 11 },
    wallPlacements: {
      wood: { left: '39%', top: '31%', width: '22%', zIndex: 12 },
      mint: { left: '38%', top: '47%', width: '23%', zIndex: 11 },
      studio: { left: '37%', top: '18%', width: '25%', zIndex: 11 },
    },
  },
  {
    id: 'bunting',
    name: 'Reporter Bunting Banner',
    description: 'Bright blue and yellow flags celebrating every finished reading trail.',
    cost: 45,
    image: '/assets/quest/garage-item-bunting.webp',
    placement: { left: '26%', top: '18%', width: '48%', zIndex: 12 },
    wallPlacements: {
      wood: { left: '26%', top: '14%', width: '48%', zIndex: 12 },
      mint: { left: '26%', top: '13%', width: '48%', zIndex: 12 },
      studio: { left: '26%', top: '6%', width: '48%', zIndex: 12 },
    },
  },
  {
    id: 'trophy',
    name: 'Golden Star Trophy',
    description: 'Shining honor award for Junior Reporters who complete community missions.',
    cost: 65,
    image: '/assets/quest/garage-item-trophy.webp',
    placement: { left: '72%', top: '56%', width: '15%', zIndex: 13 },
    wallPlacements: {
      wood: { left: '64%', top: '63%', width: '13%', zIndex: 14 },
      mint: { left: '65%', top: '62%', width: '13%', zIndex: 14 },
      studio: { left: '28%', top: '46%', width: '12%', zIndex: 15 },
    },
  },
  {
    id: 'camera',
    name: 'Press Camera Tripod',
    description: 'Ready to photograph clues and community interviews in the field.',
    cost: 70,
    image: '/assets/quest/garage-item-camera.webp',
    placement: { left: '16%', top: '44%', width: '15%', zIndex: 13 },
    wallPlacements: {
      wood: { left: '25%', top: '47%', width: '13%', zIndex: 14 },
      mint: { left: '24%', top: '46%', width: '13%', zIndex: 14 },
      studio: { left: '12%', top: '39%', width: '14%', zIndex: 14 },
    },
  },
  {
    id: 'spotlight',
    name: 'Studio Softbox Light',
    description: 'Lights up your station for crisp evening news broadcasts.',
    cost: 60,
    image: '/assets/quest/garage-item-spotlight.webp',
    placement: { left: '77%', top: '44%', width: '15%', zIndex: 13 },
    wallPlacements: {
      wood: { left: '75%', top: '47%', width: '13%', zIndex: 14 },
      mint: { left: '71%', top: '46%', width: '13%', zIndex: 14 },
      studio: { left: '81%', top: '42%', width: '14%', zIndex: 14 },
    },
  },
  {
    id: 'desk',
    name: 'Reporter Broadcast Desk',
    description: 'Your own wooden anchor desk with a microphone and field camera.',
    cost: 80,
    image: '/assets/quest/garage-item-desk.webp',
    placement: { left: '53%', top: '55%', width: '28%', zIndex: 12 },
    wallPlacements: {
      wood: { left: '56%', top: '61%', width: '25%', zIndex: 12 },
      mint: { left: '56%', top: '60%', width: '25%', zIndex: 12 },
      studio: { left: '56%', top: '66%', width: '26%', zIndex: 12 },
    },
  },
] as const

export const GARAGE_WALL_BY_ID = Object.fromEntries(GARAGE_WALLS.map((w) => [w.id, w])) as Record<
  string,
  GarageWall
>

export const GARAGE_ITEM_BY_ID = Object.fromEntries(GARAGE_ITEMS.map((i) => [i.id, i])) as Record<
  string,
  GarageItem
>

export const TOTAL_GARAGE_UPGRADES =
  GARAGE_ITEMS.length + GARAGE_WALLS.filter((w) => w.cost > 0).length
