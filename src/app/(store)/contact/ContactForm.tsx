'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Turnstile } from '@/components/ui/Turnstile';
import { useToast } from '@/components/ui/Toast';
import { BRAND } from '@/lib/constants/site';

export function ContactForm() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      showToast('Please enter your name, valid email, and a message (at least 10 characters).', 'danger');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          subject: subject.trim() || 'General Inquiry',
          message: message.trim(),
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Could not submit inquiry. Please try again.', 'danger');
      } else {
        setSubmitted(true);
        setName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
        showToast(`Message sent to ${BRAND.shortName} concierge!`, 'success');
      }
    } catch {
      showToast('Network error while sending message.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-700" />
        <h3 className="mt-4 text-lg font-bold uppercase tracking-tight">Inquiry Received</h3>
        <p className="mt-2 max-w-md text-xs leading-relaxed text-muted">
          Thank you for contacting {BRAND.fullName}. Our team will follow up shortly via phone or
          WhatsApp.
        </p>
        <Button type="button" onClick={() => setSubmitted(false)} className="mt-6">
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
            Full Name *
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
            Phone / WhatsApp
          </label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01700000024"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
            Email *
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
            Topic / Order No
          </label>
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Sizing help, bulk kit, exchange..."
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
          Message *
        </label>
        <textarea
          rows={5}
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`How can ${BRAND.shortName} help you today?`}
          required
          className="w-full border border-line bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none"
        />
      </div>

      <Turnstile
        onVerify={(token) => setTurnstileToken(token)}
        onExpire={() => setTurnstileToken('')}
      />

      <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
        <Send className="mr-2 h-3.5 w-3.5" />
        {submitting ? 'Sending...' : 'Send Message'}
      </Button>
    </form>
  );
}
