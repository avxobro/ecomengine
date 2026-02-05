'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';

interface ContactFormProps {
  storeSlug: string;
}

export default function ContactForm({ storeSlug }: ContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          storeSlug,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to send message');
      }

      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setAgreedToTerms(false);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-[#FFFFFF] border-4 border-[#0F140A] rounded-2xl p-8 text-center shadow-xl">
        <div className="text-6xl mb-4">✅</div>
        <h3 className="text-3xl font-black text-[#0F140A] mb-3 uppercase bubblo-heading">Message Sent!</h3>
        <p className="text-lg text-[#0F140A] mb-6 font-bold">
          Thank you for contacting us. We'll get back to you as soon as possible! 💬
        </p>
        <button 
          onClick={() => setSubmitted(false)}
          className="bg-[#FF4A5D] hover:bg-[#0F140A] text-white px-8 py-4 rounded-full font-black text-lg transition-all shadow-lg hover:shadow-xl uppercase"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <Label htmlFor="name" className="text-lg font-black text-[#0F140A] uppercase">Your Name *</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="John Doe"
          className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
        />
      </div>

      <div className="space-y-3">
        <Label htmlFor="email" className="text-lg font-black text-[#0F140A] uppercase">Email Address *</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="john@example.com"
          className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
        />
      </div>

      <div className="space-y-3">
        <Label htmlFor="subject" className="text-lg font-black text-[#0F140A] uppercase">Subject *</Label>
        <Input
          id="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          placeholder="How can we help?"
          className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
        />
      </div>

      <div className="space-y-3">
        <Label htmlFor="message" className="text-lg font-black text-[#0F140A] uppercase">Message *</Label>
        <Textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          placeholder="Tell us what's on your mind..."
          rows={6}
          className="text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] resize-none"
        />
      </div>

      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          id="terms"
          checked={agreedToTerms}
          onChange={(e) => setAgreedToTerms(e.target.checked)}
          required
          className="mt-1 h-5 w-5 rounded border-2 border-[#0F140A] text-[#FF4A5D] focus:ring-[#FF4A5D]"
        />
        <label htmlFor="terms" className="text-sm text-[#0F140A] font-medium">
          I agree to the{' '}
          <Link href={`/${storeSlug}/terms-of-service`} className="text-[#FF4A5D] hover:text-[#0F140A] font-black underline">
            Terms of Service
          </Link>
          {' '}and{' '}
          <Link href={`/${storeSlug}/privacy`} className="text-[#FF4A5D] hover:text-[#0F140A] font-black underline">
            Privacy Policy
          </Link>
          {' '}*
        </label>
      </div>

      <button 
        type="submit"
        disabled={loading || !agreedToTerms}
        className="w-full h-16 bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black text-xl rounded-full shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase"
      >
        {loading ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}

