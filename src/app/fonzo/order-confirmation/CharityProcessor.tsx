'use client';

import { useEffect } from 'react';

interface CharityProcessorProps {
  orderId: string;
  storeId: string;
}

export default function CharityProcessor({ orderId, storeId }: CharityProcessorProps) {
  useEffect(() => {
    const processCharityDonation = async () => {
      try {
        // Get charity selection from localStorage
        const charityId = localStorage.getItem('pending_charity_donation');
        
        if (!charityId) {
          return; // No charity selected
        }

        // Send charity selection to server
        const response = await fetch('/api/orders/update-charity', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order_id: orderId,
            charity_donation_id: charityId,
            store_id: storeId,
          }),
        });

        if (response.ok) {
          console.log('Charity donation processed successfully');
          // Clear the localStorage after successful processing
          localStorage.removeItem('pending_charity_donation');
        } else {
          console.error('Failed to process charity donation');
        }
      } catch (error) {
        console.error('Error processing charity donation:', error);
      }
    };

    processCharityDonation();
  }, [orderId, storeId]);

  return null; // This component doesn't render anything
}