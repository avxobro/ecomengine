/**
 * ShipStation API Integration
 * 
 * Handles order creation and webhook processing for ShipStation fulfillment
 */

interface ShipStationAddress {
  name: string;
  street1: string;
  street2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  phone?: string;
}

interface ShipStationItem {
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  weight?: {
    value: number;
    units: 'ounces' | 'grams';
  };
}

interface ShipStationOrder {
  orderNumber: string;
  orderKey: string;
  orderDate: string;
  orderStatus: 'awaiting_shipment' | 'shipped' | 'cancelled';
  customerEmail: string;
  billTo: ShipStationAddress;
  shipTo: ShipStationAddress;
  items: ShipStationItem[];
  amountPaid?: number;
  shippingAmount?: number;
  carrierCode?: string;
  serviceCode?: string;
}

/**
 * Get ShipStation API credentials
 */
function getShipStationConfig() {
  const apiKey = process.env.SHIPSTATION_API_KEY;
  const apiSecret = process.env.SHIPSTATION_API_SECRET;
  const apiUrl = process.env.SHIPSTATION_API_URL || 'https://ssapi.shipstation.com';

  if (!apiKey || !apiSecret) {
    throw new Error('ShipStation API credentials not configured');
  }

  return { apiKey, apiSecret, apiUrl };
}

/**
 * Create authorization header for ShipStation API
 */
function getAuthHeader(): string {
  const { apiKey, apiSecret } = getShipStationConfig();
  const credentials = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');
  return `Basic ${credentials}`;
}

/**
 * Create or update an order in ShipStation
 */
export async function createShipStationOrder(order: ShipStationOrder): Promise<any> {
  const { apiUrl } = getShipStationConfig();

  console.log('DEBUG - Sending to ShipStation API:', JSON.stringify(order, null, 2));

  const response = await fetch(`${apiUrl}/orders/createorder`, {
    method: 'POST',
    headers: {
      'Authorization': getAuthHeader(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(order),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('ShipStation API error response:', error);
    throw new Error(`ShipStation API error: ${response.status} - ${error}`);
  }

  const result = await response.json();
  console.log('DEBUG - ShipStation API response:', JSON.stringify(result, null, 2));
  return result;
}

/**
 * Cancel an order in ShipStation
 */
export async function cancelShipStationOrder(orderNumber: string): Promise<any> {
  return createShipStationOrder({
    orderNumber,
    orderKey: orderNumber,
    orderDate: new Date().toISOString(),
    orderStatus: 'cancelled',
    customerEmail: '',
    billTo: {} as ShipStationAddress,
    shipTo: {} as ShipStationAddress,
    items: [],
  });
}

/**
 * Format order data for ShipStation
 */
export function formatOrderForShipStation(
  orderNumber: string,
  customerEmail: string,
  shippingAddress: any,
  items: Array<{
    sku: string;
    name: string;
    quantity: number;
    price: number;
  }>,
  totalAmount: number,
  shippingAmount: number = 0
): ShipStationOrder {
  // Format address for ShipStation
  const formatAddress = (addr: any): ShipStationAddress => ({
    name: addr.full_name || addr.name || '',
    street1: addr.address_line1 || addr.street1 || '',
    street2: addr.address_line2 || addr.street2 || '',
    city: addr.city || '',
    state: addr.state || addr.county || '',
    postalCode: addr.postcode || addr.postal_code || '',
    country: addr.country || 'GB', // Default to UK
    phone: addr.phone || '',
  });

  const shipTo = formatAddress(shippingAddress);
  const billTo = formatAddress(shippingAddress); // Use same address for billing

  // Format items for ShipStation
  const shipStationItems: ShipStationItem[] = items.map(item => ({
    sku: item.sku,
    name: item.name,
    quantity: item.quantity,
    unitPrice: item.price,
    // Default weight - adjust based on your products
    weight: {
      value: 500, // 500g per item
      units: 'grams',
    },
  }));

  return {
    orderNumber,
    orderKey: orderNumber,
    orderDate: new Date().toISOString(),
    orderStatus: 'awaiting_shipment',
    customerEmail,
    billTo,
    shipTo,
    items: shipStationItems,
    amountPaid: totalAmount,
    shippingAmount,
  };
}

/**
 * Fetch shipment details from ShipStation resource URL
 * Used when processing webhooks
 */
export async function fetchShipmentDetails(resourceUrl: string): Promise<any> {
  const response = await fetch(resourceUrl, {
    headers: {
      'Authorization': getAuthHeader(),
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to fetch shipment details: ${response.status} - ${error}`);
  }

  const data = await response.json();

  console.log('DEBUG - ShipStation resource_url response:', JSON.stringify(data, null, 2));

  // Handle response structure where shipment is nested in 'shipments' array
  const shipment = (data.shipments && Array.isArray(data.shipments) && data.shipments.length > 0)
    ? data.shipments[0]
    : data;

  console.log('DEBUG - Extracted shipment object:', JSON.stringify(shipment, null, 2));

  return {
    orderNumber: shipment.orderNumber || null,
    trackingNumber: shipment.trackingNumber || null,
    carrierCode: shipment.carrierCode || null,
    shipDate: shipment.shipDate || null,
  };
}
