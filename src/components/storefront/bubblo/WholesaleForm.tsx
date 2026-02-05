'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface WholesaleFormProps {
  storeSlug: string;
}

export default function WholesaleForm({ storeSlug }: WholesaleFormProps) {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    businessName: '',
    email: '',
    phone: '',
    businessType: '',
    businessTypeOther: '',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/wholesale/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          storeSlug,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitted(true);
        toast.success('🎉 Enquiry submitted successfully!');
      } else {
        toast.error(data.error || 'Failed to submit enquiry');
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-[#fefefe] rounded-3xl p-12 shadow-2xl text-center border border-gray-200">
        <div className="bg-[#FF4A5D] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-12 w-12 text-white" />
        </div>
        <h3 className="text-3xl font-black text-[#0F140A] mb-4">Thank You! 🎉</h3>
        <p className="text-xl text-[#0F140A] font-bold mb-6">
          We've received your wholesale enquiry and will be in touch within 24 hours.
        </p>
        <p className="text-[#0F140A] font-medium">
          In the meantime, check your inbox for a confirmation email.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#fefefe] rounded-3xl p-12 shadow-2xl border border-gray-200">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="firstName" className="block text-[#0F140A] font-black mb-2">
              First Name *
            </label>
            <Input
              id="firstName"
              name="firstName"
              type="text"
              required
              value={formData.firstName}
              onChange={handleChange}
              className="w-full px-6 py-4 h-14 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
              placeholder="John"
            />
          </div>

          <div>
            <label htmlFor="lastName" className="block text-[#0F140A] font-black mb-2">
              Last Name *
            </label>
            <Input
              id="lastName"
              name="lastName"
              type="text"
              required
              value={formData.lastName}
              onChange={handleChange}
              className="w-full px-6 py-4 h-14 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
              placeholder="Smith"
            />
          </div>
        </div>

        <div>
          <label htmlFor="businessName" className="block text-[#0F140A] font-black mb-2">
            Business Name *
          </label>
          <Input
            id="businessName"
            name="businessName"
            type="text"
            required
            value={formData.businessName}
            onChange={handleChange}
            className="w-full px-6 py-4 h-14 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
            placeholder="Your Awesome Business"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-[#0F140A] font-black mb-2">
            Email Address *
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="w-full px-6 py-4 h-14 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
            placeholder="hello@yourbusiness.com"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-[#0F140A] font-black mb-2">
            Phone Number *
          </label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-6 py-4 h-14 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
            placeholder="07XXX XXX XXX"
          />
        </div>

        <div>
          <label htmlFor="businessType" className="block text-[#0F140A] font-black mb-2">
            Business Type *
          </label>
          <select
            id="businessType"
            name="businessType"
            required
            value={formData.businessType}
            onChange={handleChange}
            className="w-full px-6 py-4 h-14 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D] appearance-none"
          >
            <option value="">Select...</option>
            <option value="retail">Retail Store</option>
            <option value="cafe">Café / Coffee Shop</option>
            <option value="restaurant">Restaurant</option>
            <option value="gym">Gym / Fitness Studio</option>
            <option value="hotel">Hotel</option>
            <option value="other">Other</option>
          </select>
        </div>

        {formData.businessType === 'other' && (
          <div>
            <label htmlFor="businessTypeOther" className="block text-[#0F140A] font-black mb-2">
              Please specify your business type *
            </label>
            <Input
              id="businessTypeOther"
              name="businessTypeOther"
              type="text"
              required
              value={formData.businessTypeOther}
              onChange={handleChange}
              className="w-full px-6 py-4 h-14 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
              placeholder="e.g., Event Venue, Office Building, etc."
            />
          </div>
        )}

        <div>
          <label htmlFor="message" className="block text-[#0F140A] font-black mb-2">
            Additional Information
          </label>
          <Textarea
            id="message"
            name="message"
            rows={5}
            value={formData.message}
            onChange={handleChange}
            className="w-full px-6 py-4 rounded-3xl border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D] resize-none"
            placeholder="Tell us about your business and how you'd like to work with Bubblo..."
          />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="w-full bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black text-xl py-8 rounded-full shadow-2xl hover:shadow-3xl transition-all disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="mr-3 h-6 w-6 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Submit Enquiry
              <ArrowRight className="ml-3 h-6 w-6" />
            </>
          )}
        </Button>

        <p className="text-center text-sm text-[#0F140A] font-medium">
          We respect your privacy. Your information will never be shared.
        </p>
      </form>
    </div>
  );
}








