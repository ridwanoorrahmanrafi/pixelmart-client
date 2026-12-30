"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    toast.success("Message received! Our support team will follow up shortly.");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 grid gap-8 md:grid-cols-12">
      <div className="md:col-span-5 space-y-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Contact</p>
        <h1 className="pm-section-heading text-3xl">Get in touch</h1>
        <p className="text-sm text-ink-secondary leading-relaxed">
          Questions about licensing, creator onboarding, or an order? Reach out anytime.
        </p>
        <div className="space-y-3 pt-2 text-sm text-ink-secondary">
          <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-brand" /> support@pixelmart.dev</p>
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand" /> Dhaka, Bangladesh</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="md:col-span-7 pm-card p-6 sm:p-8 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="pm-input" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pm-input" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Message</label>
          <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="pm-input" />
        </div>
        <button type="submit" className="pm-btn-primary w-full py-2.5"><Send className="h-4 w-4" /> Send Message</button>
      </form>
    </div>
  );
}
