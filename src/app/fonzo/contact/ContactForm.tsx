'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { Send, CheckCircle2 } from 'lucide-react';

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
      <div className="bg-white border border-[#0066CC]/30 rounded-[40px] p-12 text-center shadow-md relative overflow-hidden group">
        <div className="bg-[#F0F2F5] w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-md">
          <CheckCircle2 className="h-12 w-12 text-[#0066CC]" strokeWidth={3} />
        </div>
        <h3 className="text-4xl font-black text-[#1a1a2e] mb-4 uppercase fonzo-heading leading-tight">Message Sent!</h3>
        <p className="text-xl text-gray-500 mb-10 font-bold tracking-tighter uppercase">
          Thank you for reaching out. We'll get back to you as soon as possible!
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="bg-[#0066CC] text-white hover:bg-[#004999] px-10 py-5 rounded-full font-black text-lg transition-all shadow-md uppercase"
        >
          Send Another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-3 group">
          <Label htmlFor="name" className="text-sm font-black text-gray-500 uppercase tracking-[0.2em] ml-2">Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="John Doe"
            className="h-16 text-lg rounded-3xl bg-white border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] transition-all px-6"
          />
        </div>

        <div className="space-y-3 group">
          <Label htmlFor="email" className="text-sm font-black text-gray-500 uppercase tracking-[0.2em] ml-2">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="john@example.com"
            className="h-16 text-lg rounded-3xl bg-white border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] transition-all px-6"
          />
        </div>
      </div>

      <div className="space-y-3 group">
        <Label htmlFor="subject" className="text-sm font-black text-gray-500 uppercase tracking-[0.2em] ml-2">Subject</Label>
        <Input
          id="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          placeholder="How can we help?"
          className="h-16 text-lg rounded-3xl bg-white border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] transition-all px-6"
        />
      </div>

      <div className="space-y-3 group">
        <Label htmlFor="message" className="text-sm font-black text-gray-500 uppercase tracking-[0.2em] ml-2">Message</Label>
        <Textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          placeholder="Tell us what's on your mind..."
          rows={6}
          className="text-lg rounded-[32px] bg-white border-gray-200 text-[#1a1a2e] placeholder:text-gray-300 focus:border-[#0066CC] focus:ring-[#0066CC] transition-all px-6 py-6 resize-none"
        />
      </div>

      <div className="flex items-start gap-4 p-2">
        <div className="relative flex items-center">
          <input
            type="checkbox"
            id="terms"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            required
            className="h-6 w-6 rounded-lg border-2 border-gray-200 bg-white text-[#0066CC] focus:ring-[#0066CC] cursor-pointer"
          />
        </div>
        <label htmlFor="terms" className="text-sm text-gray-500 font-bold uppercase tracking-widest leading-relaxed">
          I agree to the{' '}
          <Link href={`/${storeSlug}/terms-of-service`} className="text-[#0066CC] hover:text-[#004999] underline transition-colors">
            Terms
          </Link>
          {' '}and{' '}
          <Link href={`/${storeSlug}/privacy`} className="text-[#0066CC] hover:text-[#004999] underline transition-colors">
            Privacy Policy
          </Link>
        </label>
      </div>

      <button
        type="submit"
        disabled={loading || !agreedToTerms}
        className="w-full h-20 bg-[#0066CC] hover:bg-[#004999] text-white font-black text-2xl rounded-full shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase flex items-center justify-center gap-4 group"
      >
        {loading ? 'Sending...' : (
          <>
            Send Message
            <Send className="h-6 w-6 group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform" strokeWidth={3} />
          </>
        )}
      </button>
    </form>
  );
}
