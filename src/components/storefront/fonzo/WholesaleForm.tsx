'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowRight, CheckCircle, Loader2, Star, Sparkles, Building2 } from 'lucide-react';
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
        toast.success('Enquiry submitted successfully!');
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
      <div className="bg-[#F0F2F5] border border-[#0066CC]/20 rounded-[40px] p-12 text-center shadow-sm relative overflow-hidden group">
        <div className="bg-white w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-10 shadow-lg">
          <CheckCircle className="h-12 w-12 text-[#0066CC]" strokeWidth={3} />
        </div>
        <h3 className="text-4xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading leading-tight">Partnership <br />Initiated!</h3>
        <p className="text-xl text-gray-500 mb-10 font-bold tracking-tighter uppercase max-w-sm mx-auto">
          We've received your enquiry. Our wholesale team will be in touch within 24 hours to get you stock ready!
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="bg-[#0066CC] text-white hover:bg-[#004999] px-12 py-5 rounded-full font-black text-lg transition-all shadow-lg uppercase active:scale-95"
        >
          Send Another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <Label className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">First Name</Label>
          <Input
            name="firstName"
            required
            value={formData.firstName}
            onChange={handleChange}
            placeholder="John"
            className="h-16 text-lg rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] px-6"
          />
        </div>
        <div className="space-y-3">
          <Label className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Last Name</Label>
          <Input
            name="lastName"
            required
            value={formData.lastName}
            onChange={handleChange}
            placeholder="Smith"
            className="h-16 text-lg rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] px-6"
          />
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Business Name</Label>
        <Input
          name="businessName"
          required
          value={formData.businessName}
          onChange={handleChange}
          placeholder="Your Venue Name"
          className="h-16 text-lg rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] px-6"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <Label className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Work Email</Label>
          <Input
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="partners@business.com"
            className="h-16 text-lg rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] px-6"
          />
        </div>
        <div className="space-y-3">
          <Label className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Phone</Label>
          <Input
            name="phone"
            type="tel"
            required
            value={formData.phone}
            onChange={handleChange}
            placeholder="07XXX XXX XXX"
            className="h-16 text-lg rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] px-6"
          />
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Business Type</Label>
        <select
          name="businessType"
          required
          value={formData.businessType}
          onChange={handleChange}
          className="w-full h-16 rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] focus:border-[#0066CC] focus:ring-[#0066CC] px-6 appearance-none font-bold"
        >
          <option value="" className="bg-white text-[#1a1a2e]">Select...</option>
          <option value="retail" className="bg-white text-[#1a1a2e]">Retail Store</option>
          <option value="cafe" className="bg-white text-[#1a1a2e]">Cafe / Coffee Shop</option>
          <option value="restaurant" className="bg-white text-[#1a1a2e]">Restaurant</option>
          <option value="gym" className="bg-white text-[#1a1a2e]">Gym / Fitness Studio</option>
          <option value="hotel" className="bg-white text-[#1a1a2e]">Hotel</option>
          <option value="other" className="bg-white text-[#1a1a2e]">Other</option>
        </select>
      </div>

      {formData.businessType === 'other' && (
        <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
          <Label className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Specify Type</Label>
          <Input
            name="businessTypeOther"
            required
            value={formData.businessTypeOther}
            onChange={handleChange}
            placeholder="e.g., Event Venue"
            className="h-16 text-lg rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] px-6"
          />
        </div>
      )}

      <div className="space-y-3">
        <Label className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Your Story</Label>
        <Textarea
          name="message"
          rows={5}
          value={formData.message}
          onChange={handleChange}
          className="text-lg rounded-[32px] bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] px-6 py-6 resize-none"
          placeholder="Tell us about your space..."
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-20 bg-[#FFD000] hover:bg-[#0066CC] text-[#1a1a2e] hover:text-white font-black text-2xl rounded-full shadow-[0_20px_50px_-15px_rgba(0,102,204,0.3)] transition-all disabled:opacity-50 uppercase flex items-center justify-center gap-4 group"
      >
        {loading ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            Apply Now
            <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-2 opacity-30 group hover:opacity-100 transition-opacity">
        <Sparkles className="h-4 w-4 text-[#0066CC]" />
        <p className="text-center text-[10px] font-black uppercase tracking-[0.4em] text-[#1a1a2e]">
          Priority Partner Support Always Included
        </p>
        <Sparkles className="h-4 w-4 text-[#0066CC]" />
      </div>
    </form>
  );
}
