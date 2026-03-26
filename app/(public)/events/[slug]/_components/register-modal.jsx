"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Ticket, CheckCircle, ArrowRight } from "lucide-react";
import { useConvexMutation } from "@/hooks/use-convex-query";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { useUser } from "@clerk/nextjs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function RegisterModal({ event, isOpen, onClose }) {
  const router = useRouter();
  const { user } = useUser();
  const [name, setName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.primaryEmailAddress?.emailAddress || "");
  const [isSuccess, setIsSuccess] = useState(false);

  const { mutate: registerForEvent, isLoading } = useConvexMutation(
    api.registrations.registerForEvent
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) { toast.error("Please fill in all fields"); return; }
    try {
      await registerForEvent({ eventId: event._id, attendeeName: name, attendeeEmail: email });
      setIsSuccess(true);
      toast.success("Registration successful! 🎉");
    } catch (error) {
      toast.error(error.message || "Registration failed");
    }
  };

  const handleViewTicket = () => { router.push("/my-tickets"); onClose(); };

  // ── Success state ──────────────────────────────────────────────────────────
  if (isSuccess) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-sm p-0 overflow-hidden border-0 bg-slate-900">
          {/* Accent bar */}
          <div className="h-0.5 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500" />

          <div className="flex flex-col items-center text-center px-7 pt-8 pb-7 gap-5">
            {/* Icon ring */}
            <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/25 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-2">You&apos;re All Set!</h2>
              <p className="text-white/45 text-sm leading-relaxed">
                Your spot at <span className="text-purple-300 font-semibold">{event.title}</span> is confirmed. Check your tickets for the QR code.
              </p>
            </div>

            {/* Ticket strip */}
            <div className="w-full bg-purple-500/8 border border-purple-500/20 rounded-xl p-4 flex justify-between">
              <div className="text-left">
                <div className="text-white/35 text-xs uppercase tracking-widest mb-1">Event</div>
                <div className="text-purple-300 font-semibold text-sm">{event.title}</div>
              </div>
              <div className="text-right">
                <div className="text-white/35 text-xs uppercase tracking-widest mb-1">Price</div>
                <div className="text-purple-300 font-semibold text-sm">
                  {event.ticketType === "free" ? "Free" : `₹${event.ticketPrice}`}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="w-full flex flex-col gap-2.5">
              <button
                onClick={handleViewTicket}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-semibold text-sm rounded-xl px-4 py-3 transition-all cursor-pointer border-0"
              >
                <Ticket className="w-4 h-4" /> View My Ticket <ArrowRight className="w-3.5 h-3.5 ml-auto" />
              </button>
              <button
                onClick={onClose}
                className="w-full flex items-center justify-center bg-transparent border border-white/15 text-white/55 hover:bg-white/5 hover:text-white/80 font-medium text-sm rounded-xl px-4 py-3 transition-all cursor-pointer"
              >
                Back to Event
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // ── Registration form ──────────────────────────────────────────────────────
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 overflow-hidden border-0 bg-slate-900">
        {/* Accent bar */}
        <div className="h-0.5 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500" />

        {/* Header */}
        <div className="px-6 pt-6 pb-0">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">
              Reserve Your Spot
            </DialogTitle>
            <DialogDescription className="text-white/40 text-sm mt-1">
              Complete your registration for this event
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 pt-5 flex flex-col gap-4">

          {/* Event summary */}
          <div className="bg-purple-500/8 border border-purple-500/18 rounded-xl p-4">
            <p className="text-white font-semibold text-sm mb-1">{event.title}</p>
            <p className="text-purple-400 text-xs">
              {event.ticketType === "free" ? "✦ Free Entry" : `₹${event.ticketPrice} · Pay at venue`}
            </p>
          </div>

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-name" className="text-white/40 text-xs font-bold uppercase tracking-widest">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Smith"
              required
              className="w-full bg-white/5 border border-white/10 focus:border-purple-500/60 focus:bg-purple-500/5 focus:ring-2 focus:ring-purple-500/15 outline-none rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 transition-all"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-email" className="text-white/40 text-xs font-bold uppercase tracking-widest">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              required
              className="w-full bg-white/5 border border-white/10 focus:border-purple-500/60 focus:bg-purple-500/5 focus:ring-2 focus:ring-purple-500/15 outline-none rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 transition-all"
            />
          </div>

          {/* Terms */}
          <p className="text-white/25 text-xs leading-relaxed">
            By registering you agree to receive event updates at the email address provided.
          </p>

          <div className="h-px bg-white/8" />

          {/* Buttons */}
          <div className="flex flex-col gap-2.5">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl px-4 py-3 transition-all cursor-pointer border-0"
            >
              {isLoading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Registering…</>
              ) : (
                <><Ticket className="w-4 h-4" /> Confirm Registration <ArrowRight className="w-3.5 h-3.5 ml-auto" /></>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="w-full flex items-center justify-center bg-transparent border border-white/15 text-white/55 hover:bg-white/5 hover:text-white/80 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm rounded-xl px-4 py-3 transition-all cursor-pointer"
            >
              Cancel
            </button>
          </div>

        </form>
      </DialogContent>
    </Dialog>
  );
}