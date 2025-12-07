/**
 * Store-specific subscription pack size configurations
 */
export function getStorePackSizes(storeSlug: string): number[] {
  const packSizeMap: Record<string, number[]> = {
    'bubblo': [4, 12],
    'fonzo': [6, 18, 24],
  };

  return packSizeMap[storeSlug.toLowerCase()] || [6, 12]; // Default fallback
}

/**
 * Check if a pack size is valid for a store
 */
export function isValidPackSize(storeSlug: string, packSize: number): boolean {
  return getStorePackSizes(storeSlug).includes(packSize);
}


