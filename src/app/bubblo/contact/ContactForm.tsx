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
      <div className="bg-[#1a1f14] border border-[#FF4A5D]/30 rounded-[40px] p-12 text-center shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 text-7xl opacity-10 group-hover:scale-110 transition-transform select-none">✨</div>
        <div className="bg-black w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-3xl">
          <CheckCircle2 className="h-12 w-12 text-[#FF4A5D]" strokeWidth={3} />
        </div>
        <h3 className="text-4xl font-black text-white mb-4 uppercase italic bubblo-heading leading-tight">Message Sent!</h3>
        <p className="text-xl text-white/40 mb-10 font-bold italic tracking-tighter uppercase">
          Thank you for reaching out. We'll get back to you as soon as possible! 🫧
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="bg-white text-black hover:bg-[#93D1FD] px-10 py-5 rounded-full font-black text-lg transition-all shadow-lg uppercase italic"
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
          <Label htmlFor="name" className="text-sm font-black text-white/40 uppercase tracking-[0.2em] ml-2">Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="John Doe"
            className="h-16 text-lg rounded-3xl bg-white/5 border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] transition-all px-6"
          />
        </div>

        <div className="space-y-3 group">
          <Label htmlFor="email" className="text-sm font-black text-white/40 uppercase tracking-[0.2em] ml-2">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="john@example.com"
            className="h-16 text-lg rounded-3xl bg-white/5 border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] transition-all px-6"
          />
        </div>
      </div>

      <div className="space-y-3 group">
        <Label htmlFor="subject" className="text-sm font-black text-white/40 uppercase tracking-[0.2em] ml-2">Subject</Label>
        <Input
          id="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          placeholder="How can we help?"
          className="h-16 text-lg rounded-3xl bg-white/5 border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] transition-all px-6"
        />
      </div>

      <div className="space-y-3 group">
        <Label htmlFor="message" className="text-sm font-black text-white/40 uppercase tracking-[0.2em] ml-2">Message</Label>
        <Textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          placeholder="Tell us what's on your mind..."
          rows={6}
          className="text-lg rounded-[32px] bg-white/5 border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] transition-all px-6 py-6 resize-none"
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
            className="h-6 w-6 rounded-lg border-2 border-white/10 bg-white/5 text-[#FF4A5D] focus:ring-[#FF4A5D] cursor-pointer"
          />
        </div>
        <label htmlFor="terms" className="text-sm text-white/40 font-bold uppercase tracking-widest leading-relaxed">
          I agree to the{' '}
          <Link href={`/${storeSlug}/terms-of-service`} className="text-white hover:text-[#93D1FD] underline transition-colors">
            Terms
          </Link>
          {' '}and{' '}
          <Link href={`/${storeSlug}/privacy`} className="text-white hover:text-[#93D1FD] underline transition-colors">
            Privacy Policy
          </Link>
        </label>
      </div>

      <button
        type="submit"
        disabled={loading || !agreedToTerms}
        className="w-full h-20 bg-[#FF4A5D] hover:bg-[#93D1FD] text-white hover:text-black font-black text-2xl rounded-full shadow-[0_20px_50px_-15px_rgba(255,74,93,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase italic flex items-center justify-center gap-4 group"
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
