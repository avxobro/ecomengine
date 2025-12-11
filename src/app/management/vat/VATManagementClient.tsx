'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { AlertTriangle, History, Save, TrendingUp, Calculator } from 'lucide-react';
import { toast } from 'sonner';
import { formatVATRate, rateToPercentage, percentageToRate, UK_VAT_RATES } from '@/lib/vat';

interface Store {
  id: string;
  name: string;
  slug: string;
  vat_rate: number;
  vat_number: string | null;
  vat_registered: boolean;
  created_at: string;
  updated_at: string;
}

interface VATHistory {
  id: string;
  store_id: string;
  old_rate: number | null;
  new_rate: number;
  changed_by: string;
  reason: string | null;
  effective_date: string;
  store_name: string;
  store_slug: string;
}

interface VATManagementClientProps {
  stores: Store[];
  history: VATHistory[];
  adminEmail: string;
}

export default function VATManagementClient({ stores, history, adminEmail }: VATManagementClientProps) {
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    vat_rate: 0,
    vat_number: '',
    vat_registered: false,
    reason: '',
  });

  const handleStoreSelect = (store: Store) => {
    setSelectedStore(store);
    setFormData({
      vat_rate: rateToPercentage(store.vat_rate),
      vat_number: store.vat_number || '',
      vat_registered: store.vat_registered,
      reason: '',
    });
  };

  const handleSave = async () => {
    if (!selectedStore) return;

    setLoading(true);
    try {
      const response = await fetch('/api/management/vat/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: selectedStore.id,
          vat_rate: percentageToRate(formData.vat_rate),
          vat_number: formData.vat_number || null,
          vat_registered: formData.vat_registered,
          reason: formData.reason,
          changed_by: adminEmail,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update VAT settings');
      }

      toast.success('VAT settings updated successfully');
      
      // Refresh the page to get updated data
      window.location.reload();
    } catch (error) {
      console.error('Error updating VAT settings:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update VAT settings');
    } finally {
      setLoading(false);
    }
  };

  const getVATStatusBadge = (store: Store) => {
    if (!store.vat_registered) {
      return <Badge variant="secondary">Not VAT Registered</Badge>;
    }
    if (store.vat_rate === 0) {
      return <Badge variant="outline">VAT Registered (0%)</Badge>;
    }
    return <Badge variant="default">VAT Registered ({formatVATRate(store.vat_rate)})</Badge>;
  };

  const quickSetRate = (rate: number) => {
    setFormData(prev => ({ ...prev, vat_rate: rateToPercentage(rate) }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Stores List */}
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Stores VAT Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stores.map((store) => (
              <div
                key={store.id}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedStore?.id === store.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleStoreSelect(store)}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900">{store.name}</h3>
                  {getVATStatusBadge(store)}
                </div>
                <p className="text-sm text-gray-600">/{store.slug}</p>
                {store.vat_number && (
                  <p className="text-xs text-gray-500 mt-1">VAT: {store.vat_number}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* VAT Configuration */}
      <div className="lg:col-span-2 space-y-6">
        {selectedStore ? (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  VAT Configuration - {selectedStore.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* VAT Registration Status */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="vat_registered" className="text-base font-medium">
                      VAT Registered
                    </Label>
                    <Switch
                      id="vat_registered"
                      checked={formData.vat_registered}
                      onCheckedChange={(checked) => 
                        setFormData(prev => ({ ...prev, vat_registered: checked }))
                      }
                    />
                  </div>
                  <p className="text-sm text-gray-600">
                    Enable if this store is registered for VAT with HMRC
                  </p>
                </div>

                {/* VAT Number */}
                {formData.vat_registered && (
                  <div className="space-y-2">
                    <Label htmlFor="vat_number">VAT Registration Number</Label>
                    <Input
                      id="vat_number"
                      value={formData.vat_number}
                      onChange={(e) => setFormData(prev => ({ ...prev, vat_number: e.target.value }))}
                      placeholder="GB123456789"
                      className="font-mono"
                    />
                    <p className="text-sm text-gray-600">
                      Enter the VAT registration number (e.g., GB123456789)
                    </p>
                  </div>
                )}

                {/* VAT Rate */}
                <div className="space-y-3">
                  <Label htmlFor="vat_rate">VAT Rate (%)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="vat_rate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={formData.vat_rate}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        vat_rate: parseFloat(e.target.value) || 0 
                      }))}
                      className="flex-1"
                    />
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => quickSetRate(UK_VAT_RATES.ZERO)}
                      >
                        0%
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => quickSetRate(UK_VAT_RATES.REDUCED)}
                      >
                        5%
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => quickSetRate(UK_VAT_RATES.STANDARD)}
                      >
                        20%
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    Standard UK VAT rate is 20%. Use 0% if not VAT registered or for zero-rated goods.
                  </p>
                </div>

                {/* Change Reason */}
                <div className="space-y-2">
                  <Label htmlFor="reason">Reason for Change</Label>
                  <Textarea
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="Explain why you're changing the VAT settings..."
                    rows={3}
                  />
                  <p className="text-sm text-gray-600">
                    This will be recorded in the audit trail
                  </p>
                </div>

                {/* Warning for VAT Changes */}
                {formData.vat_rate !== rateToPercentage(selectedStore.vat_rate) && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-amber-800">VAT Rate Change Warning</h4>
                        <p className="text-sm text-amber-700 mt-1">
                          Changing the VAT rate will affect all new orders. Existing orders and subscriptions 
                          will retain their original VAT rates. Make sure you have the legal authority to 
                          charge VAT at this rate.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Save Button */}
                <div className="flex justify-end">
                  <Button onClick={handleSave} disabled={loading}>
                    <Save className="h-4 w-4 mr-2" />
                    {loading ? 'Saving...' : 'Save VAT Settings'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Calculator className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Store</h3>
              <p className="text-gray-600">
                Choose a store from the list to configure its VAT settings
              </p>
            </CardContent>
          </Card>
        )}

        {/* VAT History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Recent VAT Changes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {history.length > 0 ? (
              <div className="space-y-3">
                {history.slice(0, 10).map((entry) => (
                  <div key={entry.id} className="border-l-4 border-blue-200 pl-4 py-2">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium text-gray-900">{entry.store_name}</span>
                      <span className="text-sm text-gray-500">
                        {new Date(entry.effective_date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Rate changed from {entry.old_rate ? formatVATRate(entry.old_rate) : 'N/A'} to{' '}
                      {formatVATRate(entry.new_rate)} by {entry.changed_by}
                    </p>
                    {entry.reason && (
                      <p className="text-xs text-gray-500 mt-1">{entry.reason}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-center py-4">No VAT changes recorded yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}