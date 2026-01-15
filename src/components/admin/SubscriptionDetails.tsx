/**
 * Example component showing how to display subscription period information
 */

'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Clock, Package } from 'lucide-react';
import { 
  getSubscriptionPeriod, 
  formatSubscriptionPeriod, 
  getNextBillingDate, 
  getDaysUntilNextBilling,
  isEvery15Days,
  isEvery30Days 
} from '@/lib/subscription-utils';
import type Stripe from 'stripe';

interface SubscriptionDetailsProps {
  subscription: Stripe.Subscription;
}

export default function SubscriptionDetails({ subscription }: SubscriptionDetailsProps) {
  const [periodInfo, setPeriodInfo] = useState<any>(null);

  useEffect(() => {
    try {
      const period = getSubscriptionPeriod(subscription);
      const nextBilling = getNextBillingDate(subscription);
      const daysUntil = getDaysUntilNextBilling(subscription);
      const displayText = formatSubscriptionPeriod(subscription);

      setPeriodInfo({
        period,
        nextBilling,
        daysUntil,
        displayText,
        is15Days: isEvery15Days(subscription),
        is30Days: isEvery30Days(subscription),
      });
    } catch (error) {
      console.error('Error getting subscription period:', error);
    }
  }, [subscription]);

  if (!periodInfo) {
    return <div>Loading subscription details...</div>;
  }

  const getFrequencyBadgeColor = () => {
    if (periodInfo.is15Days) return 'bg-green-100 text-green-800';
    if (periodInfo.is30Days) return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Subscription Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Subscription Period */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-500" />
            <span className="font-medium">Delivery Frequency</span>
          </div>
          <Badge className={getFrequencyBadgeColor()}>
            {periodInfo.displayText}
          </Badge>
        </div>

        {/* Period Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Interval:</span>
            <p className="font-medium">
              {periodInfo.period.intervalCount} {periodInfo.period.interval}
              {periodInfo.period.intervalCount > 1 ? 's' : ''}
            </p>
          </div>
          <div>
            <span className="text-gray-500">Total Days:</span>
            <p className="font-medium">{periodInfo.period.intervalDays} days</p>
          </div>
        </div>

        {/* Next Billing */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="font-medium">Next Billing</span>
          </div>
          <div className="text-right">
            <p className="font-medium">
              {periodInfo.nextBilling.toLocaleDateString()}
            </p>
            <p className="text-sm text-gray-500">
              in {periodInfo.daysUntil} days
            </p>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="flex gap-2 pt-2">
          {periodInfo.is15Days && (
            <Badge variant="outline" className="text-xs">
              Bi-weekly delivery
            </Badge>
          )}
          {periodInfo.is30Days && (
            <Badge variant="outline" className="text-xs">
              Monthly delivery
            </Badge>
          )}
          <Badge 
            variant={subscription.status === 'active' ? 'default' : 'secondary'}
            className="text-xs"
          >
            {subscription.status}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}