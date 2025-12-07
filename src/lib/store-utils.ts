/**
 * Get the base path for store links based on the current hostname
 * 
 * On custom domains (drinkbubblo.com), returns "" for clean URLs like /shipping
 * On localhost or main domain, returns "/storeslug" for paths like /bubblo/shipping
 */
export function getStoreBasePath(storeSlug: string, hostname?: string): string {
  // Domain to store slug mapping
  const domainToStore: Record<string, string> = {
    'drinkbubblo.com': 'bubblo',
    'www.drinkbubblo.com': 'bubblo',
    'drinkfonzo.com': 'fonzo',
    'www.drinkfonzo.com': 'fonzo',
  };

  // If hostname is provided and matches a custom domain for this store
  if (hostname) {
    const mappedStore = domainToStore[hostname];
    if (mappedStore === storeSlug) {
      return ''; // Clean URLs on custom domain
    }
  }

  // Default: include store slug in path
  return `/${storeSlug}`;
}

/**
 * Check if the current request is on a custom domain
 */
export function isCustomDomain(hostname: string): boolean {
  const customDomains = [
    'drinkbubblo.com',
    'www.drinkbubblo.com',
    'drinkfonzo.com',
    'www.drinkfonzo.com',
  ];
  return customDomains.includes(hostname);
}








