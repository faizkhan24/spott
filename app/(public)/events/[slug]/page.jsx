/* eslint-disable react-hooks/purity */
"use client";

import { useParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { format } from "date-fns";
import {
  Calendar, MapPin, Users, Clock, Share2,
  Ticket, ExternalLink, Loader2, CheckCircle, ArrowRight,
} from "lucide-react";
import { useConvexQuery } from "@/hooks/use-convex-query";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { useUser } from "@clerk/nextjs";
import { getCategoryIcon, getCategoryLabel } from "@/lib/data";
import RegisterModal from "./_components/register-modal";

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  const { data: event, isLoading } = useConvexQuery(api.events.getEventBySlug, { slug: params.slug });
  const { data: registration } = useConvexQuery(
    api.registrations.checkRegistration,
    event?._id ? { eventId: event._id } : "skip"
  );

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: event.title, text: event.description.slice(0, 100) + "...", url }); } catch {}
    } else {
      navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleRegister = () => {
    if (!user) { toast.error("Please sign in to register"); return; }
    setShowRegisterModal(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (!event) notFound();

  const isEventFull = event.registrationCount >= event.capacity;
  const isEventPast = event.endDate < Date.now();
  const isOrganizer = user?.id === event.organizerId;
  const fillPct = Math.min(100, Math.round((event.registrationCount / event.capacity) * 100));

  return (
    <div className="min-h-screen bg-[#0a0a0f] -mt-6 md:-mt-16 lg:-mx-5">

      {/* ── Hero banner (cover image OR gradient fallback) ── */}
      <div className="relative w-full h-64 md:h-80 overflow-hidden">
        {event.coverImage ? (
          <Image src={event.coverImage} alt={event.title} fill className="object-cover" priority />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/60 via-slate-900 to-[#0a0a0f]" />
        )}
        {/* Gradient fade to page bg */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/40 to-transparent" />

        {/* Badge overlaid on hero */}
        <div className="absolute bottom-6 left-6 md:left-10">
          <span className="inline-flex items-center gap-2 bg-black/60 backdrop-blur-sm border border-white/15 text-purple-300 text-xs font-bold tracking-widest uppercase px-3 py-1.5 rounded-full">
            {getCategoryIcon(event.category)}&nbsp;{getCategoryLabel(event.category)}
          </span>
        </div>
      </div>

      {/* ── Page content ── */}
      <div className="max-w-6xl mx-auto px-5 md:px-8 -mt-2 pb-20">

        {/* ── Title + meta ── */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight mb-5 tracking-tight">
            {event.title}
          </h1>
          <div className="flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-2 bg-white/5 border border-white/10 text-white/65 text-sm px-4 py-2 rounded-full">
              <Calendar className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              {format(event.startDate, "EEEE, MMMM dd, yyyy")}
            </span>
            <span className="inline-flex items-center gap-2 bg-white/5 border border-white/10 text-white/65 text-sm px-4 py-2 rounded-full">
              <Clock className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              {format(event.startDate, "h:mm a")} – {format(event.endDate, "h:mm a")}
            </span>
          </div>
        </div>

        {/* ── Two-col layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* ── LEFT col (2/3) ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* About */}
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
              <h2 className="text-white font-bold text-lg mb-3">About This Event</h2>
              <p className="text-white/55 text-sm leading-7 whitespace-pre-wrap">
                {event.description}
              </p>
            </div>

            {/* Location */}
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
              <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-purple-400" />
                </span>
                Location
              </h2>
              <p className="text-white font-semibold mb-1">{event.city}, {event.state || event.country}</p>
              {event.address && <p className="text-white/40 text-sm mb-4">{event.address}</p>}
              {event.venue && (
                <a
                  href={event.venue} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-purple-400 text-sm border border-purple-500/25 bg-purple-500/8 rounded-lg px-4 py-2 hover:bg-purple-500/15 transition-colors"
                >
                  View on Map <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {/* Organizer */}
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
              <h2 className="text-white font-bold text-lg mb-4">Organizer</h2>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xl font-bold shrink-0 shadow-lg shadow-purple-500/20">
                  {event.organizerName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-white font-semibold">{event.organizerName}</p>
                  <p className="text-white/40 text-xs mt-0.5">Event Organizer</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT col sidebar (1/3) ── */}
          <div className="lg:col-span-1 lg:sticky lg:top-6">

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] overflow-hidden shadow-2xl shadow-black/40">
              {/* Rainbow top accent */}
              <div className="h-[3px] bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500" />

              <div className="p-6 space-y-5">

                {/* Price block */}
                <div className="pb-5 border-b border-white/8">
                  <p className="text-white/35 text-[10px] font-bold tracking-[0.15em] uppercase mb-2">Ticket Price</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold text-white tracking-tight">
                      {event.ticketType === "free" ? "Free" : `₹${event.ticketPrice}`}
                    </span>
                    {event.ticketType === "paid" && (
                      <span className="text-white/30 text-xs">pay at venue</span>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="space-y-0.5">

                  {/* Capacity */}
                  <div className="flex items-center justify-between py-2.5 border-b border-white/6">
                    <span className="flex items-center gap-2 text-white/45 text-sm">
                      <Users className="w-4 h-4" /> Capacity
                    </span>
                    <span className="text-white font-semibold text-sm">
                      {event.registrationCount} / {event.capacity}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="pt-2.5 pb-3">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-white/30">{fillPct}% filled</span>
                      <span className="text-white/30">{100 - fillPct}% left</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Date */}
                  <div className="flex items-center justify-between py-2.5 border-b border-white/6">
                    <span className="flex items-center gap-2 text-white/45 text-sm">
                      <Calendar className="w-4 h-4" /> Date
                    </span>
                    <span className="text-white font-semibold text-sm">{format(event.startDate, "MMM dd, yyyy")}</span>
                  </div>

                  {/* Time */}
                  <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-white/45 text-sm">
                      <Clock className="w-4 h-4" /> Time
                    </span>
                    <span className="text-white font-semibold text-sm">{format(event.startDate, "h:mm a")}</span>
                  </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-white/8" />

                {/* CTA area */}
                <div className="space-y-2.5">
                  {registration ? (
                    <>
                      <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl px-4 py-3 text-sm font-medium">
                        <CheckCircle className="w-4 h-4 shrink-0" />
                        You&apos;re registered!
                      </div>
                      <button
                        onClick={() => router.push("/my-tickets")}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-semibold text-sm rounded-xl px-4 py-3.5 transition-all shadow-lg shadow-purple-500/25 border-0 cursor-pointer"
                      >
                        <Ticket className="w-4 h-4" />
                        View Ticket
                        <ArrowRight className="w-4 h-4 ml-auto" />
                      </button>
                    </>
                  ) : isEventPast ? (
                    <button disabled className="w-full flex items-center justify-center gap-2 bg-white/5 text-white/30 font-semibold text-sm rounded-xl px-4 py-3.5 cursor-not-allowed border border-white/8">
                      Event Ended
                    </button>
                  ) : isEventFull ? (
                    <button disabled className="w-full flex items-center justify-center gap-2 bg-white/5 text-white/30 font-semibold text-sm rounded-xl px-4 py-3.5 cursor-not-allowed border border-white/8">
                      Event Full
                    </button>
                  ) : isOrganizer ? (
                    <button
                      onClick={() => router.push(`/events/${event.slug}/manage`)}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-semibold text-sm rounded-xl px-4 py-3.5 transition-all shadow-lg shadow-purple-500/25 border-0 cursor-pointer"
                    >
                      Manage Event
                      <ArrowRight className="w-4 h-4 ml-auto" />
                    </button>
                  ) : (
                    <button
                      onClick={handleRegister}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-semibold text-sm rounded-xl px-4 py-3.5 transition-all shadow-lg shadow-purple-500/25 border-0 cursor-pointer"
                    >
                      <Ticket className="w-4 h-4" />
                      Register for Event
                      <ArrowRight className="w-4 h-4 ml-auto" />
                    </button>
                  )}

                  <button
                    onClick={handleShare}
                    className="w-full flex items-center justify-center gap-2 bg-transparent border border-white/10 hover:border-white/20 hover:bg-white/5 text-white/50 hover:text-white/75 font-medium text-sm rounded-xl px-4 py-3.5 transition-all cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    Share Event
                  </button>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>

      {showRegisterModal && (
        <RegisterModal event={event} isOpen={showRegisterModal} onClose={() => setShowRegisterModal(false)} />
      )}
    </div>
  );
}