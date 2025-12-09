/**
 * Klaviyo API Client
 * Handles subscribing users to lists and managing profiles
 * Supports store-specific Klaviyo accounts (Bubblo and Fonzo)
 */

const KLAVIYO_API_BASE = 'https://a.klaviyo.com/api';
const KLAVIYO_API_REVISION = '2024-06-15'; // Latest stable revision as of Dec 2024

interface KlaviyoProfile {
  email?: string;
  phone_number?: string;
  first_name?: string;
  last_name?: string;
  properties?: Record<string, any>;
}

/**
 * Get Klaviyo credentials for a specific store
 */
function getKlaviyoConfig(storeSlug: 'bubblo' | 'fonzo' = 'bubblo') {
  const prefix = storeSlug.toUpperCase();
  
  return {
    privateApiKey: process.env[`${prefix}_KLAVIYO_PRIVATE_API_KEY`] || 
                   process.env.KLAVIYO_PRIVATE_API_KEY,
    publicApiKey: process.env[`${prefix}_KLAVIYO_PUBLIC_API_KEY`] || 
                  process.env.KLAVIYO_PUBLIC_API_KEY,
    listId: process.env[`${prefix}_KLAVIYO_LIST_ID`] || 
            process.env.KLAVIYO_LIST_ID,
  };
}

/**
 * Check if a profile exists in Klaviyo by email
 */
export async function checkProfileExists(
  email: string,
  storeSlug: 'bubblo' | 'fonzo' = 'bubblo'
): Promise<boolean> {
  const config = getKlaviyoConfig(storeSlug);
  
  if (!config.privateApiKey) {
    console.warn(`[Klaviyo] Private API key not configured for ${storeSlug}`);
    return false;
  }

  console.log(`[Klaviyo] Checking if profile exists (${storeSlug}):`, email);

  try {
    const response = await fetch(
      `${KLAVIYO_API_BASE}/profiles/?filter=equals(email,"${encodeURIComponent(email)}")`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Klaviyo-API-Key ${config.privateApiKey}`,
          'revision': KLAVIYO_API_REVISION,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log(`[Klaviyo] Profile check response (${storeSlug}):`, {
      status: response.status,
      ok: response.ok,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Klaviyo] Profile check API error (${storeSlug}):`, {
        status: response.status,
        error: errorText,
      });
      return false;
    }

    const data = await response.json();
    const exists = data.data && data.data.length > 0;
    console.log(`[Klaviyo] Profile exists (${storeSlug}):`, exists);
    return exists;
  } catch (error) {
    console.error(`[Klaviyo] Error checking profile (${storeSlug}):`, error);
    if (error instanceof Error) {
      console.error(`[Klaviyo] Error details (${storeSlug}):`, error.message);
    }
    return false;
  }
}

/**
 * Create or update a profile in Klaviyo
 */
export async function createOrUpdateProfile(
  profile: KlaviyoProfile,
  storeSlug: 'bubblo' | 'fonzo' = 'bubblo'
): Promise<boolean> {
  const config = getKlaviyoConfig(storeSlug);
  
  if (!config.privateApiKey) {
    console.warn(`[Klaviyo] Private API key not configured for ${storeSlug}`);
    return false;
  }

  try {
    const response = await fetch(`${KLAVIYO_API_BASE}/profiles/`, {
      method: 'POST',
      headers: {
        'Authorization': `Klaviyo-API-Key ${config.privateApiKey}`,
        'revision': KLAVIYO_API_REVISION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: {
          type: 'profile',
          attributes: {
            email: profile.email,
            phone_number: profile.phone_number,
            first_name: profile.first_name,
            last_name: profile.last_name,
            properties: profile.properties || {},
          },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Klaviyo] Create/update profile error (${storeSlug}):`, errorText);
      return false;
    }

    return true;
  } catch (error) {
    console.error(`[Klaviyo] Error creating/updating profile (${storeSlug}):`, error);
    return false;
  }
}

/**
 * Subscribe a profile to a Klaviyo list
 * This will create the profile if it doesn't exist, or update it if it does
 * Uses stable API endpoints
 */
export async function subscribeToList(
  email: string,
  storeSlug: 'bubblo' | 'fonzo' = 'bubblo',
  profile?: {
    first_name?: string;
    last_name?: string;
    phone_number?: string;
    properties?: Record<string, any>;
  }
): Promise<boolean> {
  const config = getKlaviyoConfig(storeSlug);
  
  console.log(`[Klaviyo] subscribeToList called (${storeSlug}):`, { 
    email, 
    hasApiKey: !!config.privateApiKey,
    hasListId: !!config.listId,
    listId: config.listId 
  });

  if (!config.privateApiKey || !config.listId) {
    console.warn(`[Klaviyo] Missing configuration (${storeSlug}):`, {
      hasPrivateKey: !!config.privateApiKey,
      hasListId: !!config.listId,
    });
    return false;
  }

  try {
    console.log(`[Klaviyo] Step 1: Creating/updating profile (${storeSlug})`);
    // Step 1: Create or update the profile first (without subscriptions field)
    const profileResponse = await fetch(`${KLAVIYO_API_BASE}/profiles/`, {
      method: 'POST',
      headers: {
        'Authorization': `Klaviyo-API-Key ${config.privateApiKey}`,
        'revision': KLAVIYO_API_REVISION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: {
          type: 'profile',
          attributes: {
            email,
            first_name: profile?.first_name,
            last_name: profile?.last_name,
            phone_number: profile?.phone_number,
            properties: profile?.properties || {},
          },
        },
      }),
    });

    console.log(`[Klaviyo] Profile API response (${storeSlug}):`, {
      status: profileResponse.status,
      statusText: profileResponse.statusText,
      ok: profileResponse.ok,
    });

    let profileId: string | null = null;
    
    if (profileResponse.ok) {
      const profileData = await profileResponse.json();
      profileId = profileData.data?.id || null;
      console.log(`[Klaviyo] Profile created/updated (${storeSlug}), ID:`, profileId);
    } else {
      // Profile might already exist (409 or 400), try to fetch it by email
      console.log(`[Klaviyo] Profile creation returned status (${storeSlug}):`, profileResponse.status, '- attempting to fetch by email');
      const checkResponse = await fetch(
        `${KLAVIYO_API_BASE}/profiles/?filter=equals(email,"${encodeURIComponent(email)}")`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Klaviyo-API-Key ${config.privateApiKey}`,
            'revision': KLAVIYO_API_REVISION,
            'Content-Type': 'application/json',
          },
        }
      );
      
      console.log(`[Klaviyo] Profile lookup response (${storeSlug}):`, {
        status: checkResponse.status,
        ok: checkResponse.ok,
      });
      
      if (checkResponse.ok) {
        const checkData = await checkResponse.json();
        profileId = checkData.data?.[0]?.id || null;
        if (profileId) {
          console.log(`[Klaviyo] Found existing profile ID (${storeSlug}):`, profileId);
        } else {
          console.warn(`[Klaviyo] Profile lookup returned no results (${storeSlug})`);
          // Log the original error for debugging
          const errorText = await profileResponse.text();
          console.error(`[Klaviyo] Original profile creation error (${storeSlug}):`, {
            status: profileResponse.status,
            error: errorText,
          });
        }
      } else {
        const errorText = await checkResponse.text();
        console.error(`[Klaviyo] Failed to lookup existing profile (${storeSlug}):`, errorText);
        // Also log the original error
        const originalErrorText = await profileResponse.text();
        console.error(`[Klaviyo] Original profile creation error (${storeSlug}):`, {
          status: profileResponse.status,
          error: originalErrorText,
        });
      }
    }

    if (!profileId) {
      console.error(`[Klaviyo] Failed to create or retrieve profile (${storeSlug}) - no profile ID`);
      return false;
    }

    console.log(`[Klaviyo] Step 2: Adding profile to list (${storeSlug}):`, {
      profileId,
      listId: config.listId,
    });

    // Step 2: Add profile to list using list relationships endpoint
    const listResponse = await fetch(`${KLAVIYO_API_BASE}/lists/${config.listId}/relationships/profiles/`, {
      method: 'POST',
      headers: {
        'Authorization': `Klaviyo-API-Key ${config.privateApiKey}`,
        'revision': KLAVIYO_API_REVISION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: [
          {
            type: 'profile',
            id: profileId,
          },
        ],
      }),
    });

    console.log(`[Klaviyo] List add response (${storeSlug}):`, {
      status: listResponse.status,
      statusText: listResponse.statusText,
      ok: listResponse.ok,
    });

    if (!listResponse.ok) {
      const errorText = await listResponse.text();
      // 409 means already in list, which is fine
      if (listResponse.status === 409) {
        console.log(`[Klaviyo] Profile already in list (${storeSlug}) (409) - this is OK`);
        return true;
      } else {
        console.error(`[Klaviyo] Add to list error (${storeSlug}):`, {
          status: listResponse.status,
          error: errorText,
        });
        return false;
      }
    }

    // 204 No Content means success - don't try to parse JSON from empty response
    if (listResponse.status === 204) {
      console.log(`[Klaviyo] Successfully added profile to list (${storeSlug}) (204 No Content - success!)`);
      return true;
    }

    // Only parse JSON if there's content
    const contentType = listResponse.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      try {
        const listData = await listResponse.json();
        console.log(`[Klaviyo] Successfully added profile to list (${storeSlug}):`, listData);
      } catch (error) {
        // If parsing fails but status is OK, still consider it successful
        console.log(`[Klaviyo] Successfully added profile to list (${storeSlug}) (response OK, no JSON body)`);
      }
    } else {
      console.log(`[Klaviyo] Successfully added profile to list (${storeSlug}) (non-JSON response)`);
    }
    
    return true;
  } catch (error) {
    console.error(`[Klaviyo] Error subscribing to list (${storeSlug}):`, error);
    if (error instanceof Error) {
      console.error(`[Klaviyo] Error details (${storeSlug}):`, error.message, error.stack);
    }
    return false;
  }
}

/**
 * Check if an email is subscribed to the list and add if not
 * Quick API check - subscribes directly (Klaviyo handles duplicates gracefully)
 */
export async function ensureSubscribedToList(
  email: string,
  storeSlug: 'bubblo' | 'fonzo' = 'bubblo',
  profile?: {
    first_name?: string;
    last_name?: string;
    phone_number?: string;
    properties?: Record<string, any>;
  }
): Promise<boolean> {
  const config = getKlaviyoConfig(storeSlug);
  
  if (!config.privateApiKey || !config.listId) {
    console.warn(`[Klaviyo] API keys or list ID not configured for ${storeSlug}`);
    return false;
  }

  try {
    // Quick subscribe - Klaviyo will handle if already subscribed
    return await subscribeToList(email, storeSlug, profile);
  } catch (error) {
    console.error(`[Klaviyo] Error ensuring subscription to list (${storeSlug}):`, error);
    return false;
  }
}
