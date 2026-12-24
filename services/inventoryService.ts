// src/services/inventoryService.ts

import { Stats } from '../types';

/**
 * Slots where gear and runes can be equipped.
 */
export type EquipmentSlot =
  | 'weapon'
  | 'armor'
  | 'cloak'
  | 'gloves'
  | 'boots'
  | 'necklace'
  | 'ring1'
  | 'ring2'
  | 'rune';

/**
 * Inventory item definition.
 * Maps perfectly with App.tsx <ItemBox /> usage.
 */
export interface InventoryItem {
 upgrade?:number; basePrice?:number;
  id: number; // unique per item
  name: string;
  desc: string;

  // potion | box | key | gear | material | rune
  type: 'potion' | 'box' | 'key' | 'gear' | 'material' | 'rune';

  // item rarity color-coded in Item Box
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';

  // gear & rune only
  slot?: EquipmentSlot;

  // stat bonuses (optional)
  bonuses?: Partial<Stats>;
}
