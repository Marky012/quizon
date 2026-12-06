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

export interface GarageItem {
  id: string
  name: string
  description: string
  cost: number
  image: string
  /** Percentage anchor inside the 16:10 garage preview frame. */
  placement: {
    left: string
    top: string
    width: string
    zIndex: number
  }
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
  },
  {
    id: 'box',
    name: 'Blue Supply Crate',
    description: 'Keeps field notebooks and rescue gear tidy.',
    cost: 40,
    image: '/assets/quest/garage-item-box.webp',
    placement: { left: '12%', top: '60%', width: '17%', zIndex: 13 },
  },
  {
    id: 'pennant',
    name: 'Golden Pennant Flag',
    description: 'A cheerful banner celebrating completed missions.',
    cost: 40,
    image: '/assets/quest/garage-item-pennant.webp',
    placement: { left: '43%', top: '41%', width: '13%', zIndex: 11 },
  },
  {
    id: 'lamp',
    name: 'Warm Hanging Lamp',
    description: 'Brightens up the reading desk for evening study.',
    cost: 50,
    image: '/assets/quest/garage-item-lamp.webp',
    placement: { left: '44%', top: '12%', width: '13%', zIndex: 14 },
  },
  {
    id: 'shelf',
    name: 'Book & Plant Shelf',
    description: 'Holds storybooks and field guides right on the wall.',
    cost: 60,
    image: '/assets/quest/garage-item-shelf.webp',
    placement: { left: '63%', top: '50%', width: '21%', zIndex: 11 },
  },
  {
    id: 'mat',
    name: 'Blue Welcome Mat',
    description: 'A cozy spot for your pup helper to rest.',
    cost: 45,
    image: '/assets/quest/garage-item-mat.webp',
    placement: { left: '34%', top: '76%', width: '32%', zIndex: 10 },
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
