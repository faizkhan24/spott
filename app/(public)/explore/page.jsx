"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Users, ArrowRight, Loader2, Flame, Sparkles, Navigation } from "lucide-react";
import { format } from "date-fns";
import { useConvexQuery } from "@/hooks/use-convex-query";
import { api } from "@/convex/_generated/api";

import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import { CATEGORIES } from "@/lib/data";
import Autoplay from "embla-carousel-autoplay";
import EventCard from "@/components/event-card";
import { createLocationSlug } from "@/hooks/location-utils";

export default function ExplorePage() {
  const router = useRouter();
  const plugin = useRef(Autoplay({ delay: 3500, stopOnInteraction: true }));

  const { data: currentUser } = useConvexQuery(api.users.getCurrentUser);

  const { data: featuredEvents, isLoading: loadingFeatured } = useConvexQuery(
    api.explore.getFeaturedEvents, { limit: 3 }
  );
  const { data: localEvents, isLoading: loadingLocal } = useConvexQuery(
    api.explore.getEventsByLocation,
    {
      city: currentUser?.location?.city || "Gurugram",
      state: currentUser?.location?.state || "Haryana",
      limit: 4,
    }
  );
  const { data: popularEvents, isLoading: loadingPopular } = useConvexQuery(
    api.explore.getPopularEvents, { limit: 6 }
  );
  const { data: categoryCounts } = useConvexQuery(api.explore.getCategoryCounts);

  const handleEventClick = (slug) => router.push(`/events/${slug}`);
  const handleCategoryClick = (categoryId) => router.push(`/explore/${categoryId}`);
  const handleViewLocalEvents = () => {
    const city = currentUser?.location?.city || "Gurugram";
    const state = currentUser?.location?.state || "Haryana";
    router.push(`/explore/${createLocationSlug(city, state)}`);
  };

  const categoriesWithCounts = CATEGORIES.map((cat) => ({
    ...cat,
    count: categoryCounts?.[cat.id] || 0,
  }));

  const isLoading = loadingFeatured || loadingLocal || loadingPopular;

  if (isLoading) {
    return (
      <div style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <style>{`
          @keyframes ep-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
          .ep-spinner { animation: ep-spin 1s linear infinite; }
          @keyframes ep-pulse-ring {
            0%   { transform: scale(0.8); opacity:0.8; }
            100% { transform: scale(1.6); opacity:0; }
          }
        `}</style>
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{
            position: "absolute", width: "60px", height: "60px", borderRadius: "50%",
            border: "2px solid rgba(99,102,241,0.4)",
            animation: "ep-pulse-ring 1.2s ease-out infinite",
          }} />
          <Loader2 size={28} color="#6366f1" className="ep-spinner" />
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

        .ep * { box-sizing: border-box; }

        .ep {
          font-family: 'DM Sans', sans-serif;
          color: #fff;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 32px 80px;
        }

        /* ── PAGE HERO ── */
        .ep-hero {
          text-align: center;
          padding: 48px 0 56px;
          position: relative;
        }
        .ep-hero-badge {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(99,102,241,0.1);
          border: 1px solid rgba(99,102,241,0.3);
          border-radius: 100px; padding: 5px 14px;
          margin-bottom: 22px;
          animation: ep-up 0.5s ease both;
        }
        .ep-hero-badge-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #6366f1;
          box-shadow: 0 0 8px #6366f1;
          animation: ep-blink 2s ease infinite;
        }
        .ep-hero-badge-text {
          font-family: 'DM Mono', monospace;
          font-size: 11px; letter-spacing: 0.12em;
          text-transform: uppercase; color: #a5b4fc;
        }
        .ep-hero-h1 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(56px, 8vw, 100px);
          line-height: 0.95; letter-spacing: 0.02em;
          margin: 0 0 20px;
          background: linear-gradient(140deg, #fff 40%, rgba(255,255,255,0.45));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: ep-up 0.55s 0.05s ease both;
        }
        .ep-hero-sub {
          font-size: 16px; line-height: 1.65;
          color: rgba(255,255,255,0.4); font-weight: 300;
          max-width: 500px; margin: 0 auto;
          animation: ep-up 0.55s 0.1s ease both;
        }

        /* ── SECTION HEADERS ── */
        .ep-section-head {
          display: flex; align-items: flex-end;
          justify-content: space-between; gap: 16px;
          margin-bottom: 24px; flex-wrap: wrap;
        }
        .ep-section-label {
          display: flex; align-items: center; gap: 8px;
          margin-bottom: 6px;
        }
        .ep-section-label-icon {
          width: 26px; height: 26px; border-radius: 7px;
          display: flex; align-items: center; justify-content: center;
        }
        .ep-section-label-text {
          font-family: 'DM Mono', monospace;
          font-size: 10px; letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        .ep-section-h2 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(28px, 4vw, 40px);
          letter-spacing: 0.03em; margin: 0;
          background: linear-gradient(135deg, #fff 40%, rgba(255,255,255,0.55));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .ep-section-sub {
          font-size: 13px; color: rgba(255,255,255,0.35);
          margin-top: 4px; font-family: 'DM Mono', monospace;
          letter-spacing: 0.04em;
        }
        .ep-view-all {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 9px 18px; border-radius: 10px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.6); font-size: 13px;
          font-family: 'DM Sans', sans-serif; font-weight: 500;
          cursor: pointer; text-decoration: none;
          transition: all 0.18s; white-space: nowrap;
          flex-shrink: 0;
        }
        .ep-view-all:hover {
          background: rgba(255,255,255,0.09);
          border-color: rgba(255,255,255,0.2);
          color: #fff;
        }
        .ep-view-all:hover svg { transform: translateX(3px); }
        .ep-view-all svg { transition: transform 0.18s; }

        /* ── FEATURED CAROUSEL ── */
        .ep-featured { margin-bottom: 72px; }
        .ep-slide {
          position: relative; height: 460px;
          border-radius: 20px; overflow: hidden;
          cursor: pointer;
        }
        .ep-slide-img { transition: transform 0.6s ease !important; }
        .ep-slide:hover .ep-slide-img { transform: scale(1.04) !important; }
        .ep-slide-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(
            to top,
            rgba(0,0,0,0.88) 0%,
            rgba(0,0,0,0.35) 45%,
            transparent 100%
          );
        }
        .ep-slide-content {
          position: absolute; inset: 0;
          display: flex; flex-direction: column;
          justify-content: flex-end; padding: 36px 40px;
        }
        .ep-slide-badge {
          display: inline-flex; align-items: center; gap: 5px;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          backdrop-filter: blur(8px);
          border-radius: 100px; padding: 4px 12px;
          font-size: 11px; color: rgba(255,255,255,0.9);
          font-family: 'DM Mono', monospace;
          letter-spacing: 0.06em;
          width: fit-content; margin-bottom: 14px;
        }
        .ep-slide-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(32px, 5vw, 56px);
          letter-spacing: 0.02em; line-height: 0.95;
          margin: 0 0 12px; color: #fff;
        }
        .ep-slide-desc {
          font-size: 14px; color: rgba(255,255,255,0.65);
          max-width: 560px; line-clamp: 2;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          margin-bottom: 20px; font-weight: 300;
          line-height: 1.6;
        }
        .ep-slide-meta {
          display: flex; align-items: center; gap: 20px;
          flex-wrap: wrap;
        }
        .ep-slide-meta-item {
          display: flex; align-items: center; gap: 6px;
          font-size: 13px; color: rgba(255,255,255,0.6);
          font-family: 'DM Mono', monospace;
        }

        /* carousel nav buttons */
        .ep-featured [data-slot="carousel-previous"],
        .ep-featured [data-slot="carousel-next"] {
          background: rgba(10,10,20,0.7) !important;
          border: 1px solid rgba(255,255,255,0.15) !important;
          color: #fff !important;
          backdrop-filter: blur(10px) !important;
          transition: background 0.2s, border-color 0.2s !important;
        }
        .ep-featured [data-slot="carousel-previous"]:hover,
        .ep-featured [data-slot="carousel-next"]:hover {
          background: rgba(99,102,241,0.3) !important;
          border-color: rgba(99,102,241,0.5) !important;
        }

        /* ── CATEGORY GRID ── */
        .ep-cats { margin-bottom: 72px; }
        .ep-cat-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 12px;
        }
        .ep-cat-card {
          display: flex; align-items: center; gap: 14px;
          padding: 16px 18px; border-radius: 14px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          cursor: pointer;
          transition: background 0.18s, border-color 0.18s,
                      transform 0.15s, box-shadow 0.18s;
          text-decoration: none;
        }
        .ep-cat-card:hover {
          background: rgba(255,255,255,0.08);
          border-color: rgba(255,255,255,0.16);
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        }
        .ep-cat-emoji {
          width: 44px; height: 44px; border-radius: 12px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; flex-shrink: 0;
          transition: background 0.18s;
        }
        .ep-cat-card:hover .ep-cat-emoji {
          background: rgba(99,102,241,0.15);
          border-color: rgba(99,102,241,0.25);
        }
        .ep-cat-name {
          font-size: 14px; font-weight: 600; color: #fff;
          margin-bottom: 2px;
        }
        .ep-cat-count {
          font-size: 11px; color: rgba(255,255,255,0.35);
          font-family: 'DM Mono', monospace;
        }

        /* ── SECTION DIVIDER ── */
        .ep-divider {
          height: 1px; margin: 0 0 72px;
          background: linear-gradient(90deg,
            transparent, rgba(255,255,255,0.07) 30%,
            rgba(255,255,255,0.07) 70%, transparent
          );
        }

        /* ── EMPTY STATE ── */
        .ep-empty {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 80px 24px; text-align: center;
          background: rgba(255,255,255,0.03);
          border: 1px dashed rgba(255,255,255,0.12);
          border-radius: 20px;
        }
        .ep-empty-icon { font-size: 56px; margin-bottom: 20px; }
        .ep-empty-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 36px; letter-spacing: 0.04em;
          margin-bottom: 10px;
        }
        .ep-empty-sub {
          color: rgba(255,255,255,0.4); font-size: 14px;
          margin-bottom: 28px;
        }
        .ep-empty-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 12px 28px; border-radius: 100px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: #fff; font-size: 14px; font-weight: 600;
          text-decoration: none; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          box-shadow: 0 8px 24px rgba(99,102,241,0.35);
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .ep-empty-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(99,102,241,0.5);
        }

        /* ── KEYFRAMES ── */
        @keyframes ep-up {
          from { opacity:0; transform: translateY(16px); }
          to   { opacity:1; transform: translateY(0); }
        }
        @keyframes ep-blink {
          0%,100% { opacity:1; box-shadow: 0 0 8px #6366f1; }
          50%      { opacity:.4; box-shadow: 0 0 16px #6366f1; }
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 640px) {
          .ep { padding: 0 16px 60px; }
          .ep-slide { height: 320px; }
          .ep-slide-content { padding: 24px 20px; }
          .ep-cat-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      <div className="ep">

        {/* ── PAGE HERO ── */}
        <div className="ep-hero">
          <div className="ep-hero-badge">
            <span className="ep-hero-badge-dot" />
            <span className="ep-hero-badge-text">
              {currentUser?.location?.city
                ? `Events in ${currentUser.location.city}`
                : "Events across India"}
            </span>
          </div>
          <h1 className="ep-hero-h1">Discover Events</h1>
          <p className="ep-hero-sub">
            Explore featured events, find what&apos;s happening near you,
            or browse trending events across India.
          </p>
        </div>

        {/* ── FEATURED CAROUSEL ── */}
        {featuredEvents?.length > 0 && (
          <div className="ep-featured">
            <div className="ep-section-head" style={{ marginBottom: "20px" }}>
              <div>
                <div className="ep-section-label">
                  <div className="ep-section-label-icon" style={{ background: "rgba(249,115,22,0.15)" }}>
                    <Sparkles size={13} color="#fb923c" />
                  </div>
                  <span className="ep-section-label-text" style={{ color: "#fb923c" }}>Featured</span>
                </div>
                <h2 className="ep-section-h2">Handpicked for You</h2>
              </div>
            </div>

            <Carousel
              plugins={[plugin.current]}
              className="w-full"
              onMouseEnter={plugin.current.stop}
              onMouseLeave={plugin.current.reset}
            >
              <CarouselContent>
                {featuredEvents.map((event) => (
                  <CarouselItem key={event._id}>
                    <div
                      className="ep-slide"
                      onClick={() => handleEventClick(event.slug)}
                    >
                      {event.coverImage ? (
                        <Image
                          src={event.coverImage}
                          alt={event.title}
                          fill
                          className="ep-slide-img object-cover"
                          priority
                        />
                      ) : (
                        <div className="absolute inset-0" style={{ backgroundColor: event.themeColor || "#6366f1" }} />
                      )}

                      <div className="ep-slide-overlay" />

                      <div className="ep-slide-content">
                        <div className="ep-slide-badge">
                          <MapPin size={10} />
                          {event.city}{event.state ? `, ${event.state}` : ""}
                        </div>

                        <h2 className="ep-slide-title">{event.title}</h2>
                        <p className="ep-slide-desc">{event.description}</p>

                        <div className="ep-slide-meta">
                          <div className="ep-slide-meta-item">
                            <Calendar size={13} />
                            {format(event.startDate, "MMM d, yyyy")}
                          </div>
                          <div className="ep-slide-meta-item">
                            <Users size={13} />
                            {event.registrationCount?.toLocaleString()} registered
                          </div>
                        </div>
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-4" />
              <CarouselNext className="right-4" />
            </Carousel>
          </div>
        )}

        {/* ── LOCAL EVENTS ── */}
        {localEvents?.length > 0 && (
          <div style={{ marginBottom: "72px" }}>
            <div className="ep-section-head">
              <div>
                <div className="ep-section-label">
                  <div className="ep-section-label-icon" style={{ background: "rgba(52,211,153,0.15)" }}>
                    <Navigation size={13} color="#34d399" />
                  </div>
                  <span className="ep-section-label-text" style={{ color: "#34d399" }}>Near You</span>
                </div>
                <h2 className="ep-section-h2">Events in Your Area</h2>
                <p className="ep-section-sub">
                  📍 {currentUser?.location?.city || "your area"}
                  {currentUser?.location?.state ? `, ${currentUser.location.state}` : ""}
                </p>
              </div>
              <button className="ep-view-all" onClick={handleViewLocalEvents}>
                View all <ArrowRight size={14} />
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" }}>
              {localEvents.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  variant="compact"
                  onClick={() => handleEventClick(event.slug)}
                />
              ))}
            </div>
          </div>
        )}

        <div className="ep-divider" />

        {/* ── CATEGORIES ── */}
        <div className="ep-cats">
          <div className="ep-section-head">
            <div>
              <div className="ep-section-label">
                <div className="ep-section-label-icon" style={{ background: "rgba(99,102,241,0.15)" }}>
                  <span style={{ fontSize: "13px" }}>✦</span>
                </div>
                <span className="ep-section-label-text" style={{ color: "#a5b4fc" }}>Browse</span>
              </div>
              <h2 className="ep-section-h2">By Category</h2>
            </div>
          </div>

          <div className="ep-cat-grid">
            {categoriesWithCounts.map((cat) => (
              <button
                key={cat.id}
                className="ep-cat-card"
                onClick={() => handleCategoryClick(cat.id)}
              >
                <div className="ep-cat-emoji">{cat.icon}</div>
                <div style={{ textAlign: "left" }}>
                  <div className="ep-cat-name">{cat.label}</div>
                  <div className="ep-cat-count">
                    {cat.count} event{cat.count !== 1 ? "s" : ""}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="ep-divider" />

        {/* ── POPULAR EVENTS ── */}
        {popularEvents?.length > 0 && (
          <div style={{ marginBottom: "40px" }}>
            <div className="ep-section-head">
              <div>
                <div className="ep-section-label">
                  <div className="ep-section-label-icon" style={{ background: "rgba(239,68,68,0.15)" }}>
                    <Flame size={13} color="#f87171" />
                  </div>
                  <span className="ep-section-label-text" style={{ color: "#f87171" }}>Trending</span>
                </div>
                <h2 className="ep-section-h2">Popular Across India</h2>
                <p className="ep-section-sub">Most attended events nationwide</p>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "16px" }}>
              {popularEvents.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  variant="list"
                  onClick={() => handleEventClick(event.slug)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── EMPTY STATE ── */}
        {!featuredEvents?.length && !localEvents?.length && !popularEvents?.length && (
          <div className="ep-empty">
            <div className="ep-empty-icon">🎉</div>
            <h2 className="ep-empty-title">No Events Yet</h2>
            <p className="ep-empty-sub">Be the first to create an event in your area!</p>
            <a href="/create-event" className="ep-empty-btn">
              <Sparkles size={15} />
              Create Event
            </a>
          </div>
        )}

      </div>
    </>
  );
}