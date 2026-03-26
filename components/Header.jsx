"use client";

import { SignInButton, UserButton } from "@clerk/nextjs";
import { Authenticated, Unauthenticated } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { BarLoader } from "react-spinners";
import { useStoreUser } from "@/hooks/use-store-user";
import { Building, Plus, Ticket, Compass } from "lucide-react";
import OnboardingModal from "./onboarding-modal";
import { useOnboarding } from "@/hooks/use-onboarding";
import SearchLocationBar from "./search-location-bar";

const Header = () => {
  const { isLoading } = useStoreUser();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { showOnboarding, handleOnboardingComplete, handleOnboardingSkip } =
    useOnboarding();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap');

        /* ── nav shell ── */
        .hdr-nav {
          position: fixed; top: 0; left: 0; right: 0;
          z-index: 50;
          transition: all 0.35s ease;
        }

        /* scrolled state — dark glass pill */
        .hdr-nav.scrolled {
          padding: 10px 24px;
        }
        .hdr-nav.scrolled .hdr-inner {
          background: rgba(6, 6, 14, 0.82);
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 18px;
          box-shadow:
            0 8px 32px rgba(0,0,0,0.45),
            0 1px 0 rgba(255,255,255,0.06) inset,
            0 0 0 1px rgba(99,102,241,0.08);
          backdrop-filter: blur(24px) saturate(1.4);
          -webkit-backdrop-filter: blur(24px) saturate(1.4);
          padding: 10px 20px;
        }

        /* default state */
        .hdr-nav:not(.scrolled) .hdr-inner {
          background: rgba(6,6,14,0.65);
          border-bottom: 1px solid rgba(255,255,255,0.07);
          backdrop-filter: blur(20px) saturate(1.3);
          -webkit-backdrop-filter: blur(20px) saturate(1.3);
          padding: 14px 32px;
        }

        .hdr-inner {
          max-width: 1280px; margin: 0 auto;
          display: flex; align-items: center;
          justify-content: space-between; gap: 16px;
          transition: all 0.35s ease;
          position: relative;
        }

        /* animated top accent line */
        .hdr-inner::before {
          content: '';
          position: absolute; top: 0; left: 10%; right: 10%;
          height: 1px;
          background: linear-gradient(90deg,
            transparent 0%,
            rgba(99,102,241,0.6) 40%,
            rgba(168,85,247,0.6) 60%,
            transparent 100%
          );
          opacity: 0;
          transition: opacity 0.4s ease;
          border-radius: 1px;
        }
        .hdr-nav.scrolled .hdr-inner::before { opacity: 1; }

        /* ── logo ── */
        .hdr-logo {
          flex-shrink: 0;
          display: flex; align-items: center;
          text-decoration: none;
          position: relative;
        }
        .hdr-logo img {
          height: 36px !important;
          width: auto !important;
          transition: filter 0.2s;
        }
        .hdr-logo:hover img { filter: drop-shadow(0 0 8px rgba(99,102,241,0.6)); }

        /* ── search center ── */
        .hdr-search {
          flex: 1; max-width: 420px;
          display: flex; justify-content: center;
        }
        .hdr-search > * {
          width: 100%;
        }

        /* ── right side ── */
        .hdr-right {
          display: flex; align-items: center; gap: 4px;
          flex-shrink: 0;
        }

        /* ghost nav links */
        .hdr-link {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 7px 13px; border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; font-weight: 500;
          color: rgba(255,255,255,0.5);
          text-decoration: none; border: none;
          background: transparent; cursor: pointer;
          transition: color 0.18s, background 0.18s;
          white-space: nowrap;
          letter-spacing: 0.01em;
        }
        .hdr-link:hover {
          color: #fff;
          background: rgba(255,255,255,0.07);
        }

        /* explore link — slightly more visible */
        .hdr-link-explore {
          color: rgba(255,255,255,0.65);
        }
        .hdr-link-explore:hover {
          color: #fff;
          background: rgba(99,102,241,0.12);
        }

        /* divider */
        .hdr-sep {
          width: 1px; height: 22px;
          background: rgba(255,255,255,0.1);
          margin: 0 6px; flex-shrink: 0;
        }

        /* create event CTA */
        .hdr-create {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 8px 16px; border-radius: 10px;
          background: rgba(99,102,241,0.15);
          border: 1px solid rgba(99,102,241,0.35);
          color: #a5b4fc;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; font-weight: 600;
          text-decoration: none; cursor: pointer;
          transition: background 0.18s, border-color 0.18s,
                      color 0.18s, box-shadow 0.18s, transform 0.15s;
          white-space: nowrap;
        }
        .hdr-create:hover {
          background: rgba(99,102,241,0.28);
          border-color: rgba(99,102,241,0.6);
          color: #c7d2fe;
          box-shadow: 0 0 20px rgba(99,102,241,0.25);
          transform: translateY(-1px);
        }
        .hdr-create svg { flex-shrink: 0; }

        /* sign in button */
        .hdr-signin {
          display: inline-flex; align-items: center;
          padding: 8px 18px; border-radius: 10px;
          background: #fff;
          border: none;
          color: #06060c;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; font-weight: 600;
          cursor: pointer;
          transition: background 0.18s, transform 0.15s, box-shadow 0.18s;
          white-space: nowrap;
        }
        .hdr-signin:hover {
          background: #e8e8ff;
          transform: translateY(-1px);
          box-shadow: 0 4px 16px rgba(99,102,241,0.3);
        }

        /* user button wrapper — adds a subtle ring */
        .hdr-user {
          display: flex; align-items: center;
          padding: 2px;
          border-radius: 50%;
          border: 1.5px solid rgba(99,102,241,0.35);
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .hdr-user:hover {
          border-color: rgba(99,102,241,0.65);
          box-shadow: 0 0 12px rgba(99,102,241,0.3);
        }

        /* loading bar */
        .hdr-loader {
          position: absolute; bottom: -1px; left: 0; right: 0;
          overflow: hidden; border-radius: 0 0 18px 18px;
        }

        /* mobile search row */
        .hdr-mobile-search {
          background: rgba(6,6,14,0.82);
          border-top: 1px solid rgba(255,255,255,0.06);
          padding: 10px 20px;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }

        @media (max-width: 640px) {
          .hdr-create span { display: none; }
          .hdr-create { padding: 8px 10px; }
          .hdr-link-pricing { display: none; }
        }
        @media (max-width: 480px) {
          .hdr-link-explore span { display: none; }
        }
      `}</style>

      <header className={`hdr-nav${scrolled ? " scrolled" : ""}`}>
        <div className="hdr-inner">

          {/* Logo */}
          <Link href="/" className="hdr-logo">
            <Image
              src="/spott.png"
              alt="Spott"
              width={500}
              height={500}
              className="w-full h-11"
              priority
            />
          </Link>

          {/* Search — desktop */}
          <div className="hdr-search hidden md:flex">
            <SearchLocationBar />
          </div>

          {/* Right */}
          <div className="hdr-right">
            <button
              className="hdr-link hdr-link-pricing"
              onClick={() => setShowUpgradeModal(true)}
            >
              Pricing
            </button>

            <Link href="/explore" className="hdr-link hdr-link-explore">
              <Compass size={14} />
              <span>Explore</span>
            </Link>

            <div className="hdr-sep" />

            <Authenticated>
              <Link href="/create-event" className="hdr-create">
                <Plus size={14} />
                <span>Create Event</span>
              </Link>

              <div style={{ marginLeft: "10px" }}>
                <div className="hdr-user">
                  <UserButton>
                    <UserButton.MenuItems>
                      <UserButton.Link
                        label="My Tickets"
                        labelIcon={<Ticket size={15} />}
                        href="/my-tickets"
                      />
                      <UserButton.Link
                        label="My Events"
                        labelIcon={<Building size={15} />}
                        href="/my-events"
                      />
                      <UserButton.Action label="manageAccount" />
                    </UserButton.MenuItems>
                  </UserButton>
                </div>
              </div>
            </Authenticated>

            <Unauthenticated>
              <SignInButton mode="modal">
                <button className="hdr-signin">Sign In</button>
              </SignInButton>
            </Unauthenticated>
          </div>

          {/* Loading bar */}
          {isLoading && (
            <div className="hdr-loader">
              <BarLoader width="100%" color="#818cf8" height={2} />
            </div>
          )}
        </div>

        {/* Mobile search */}
        <div className="hdr-mobile-search md:hidden">
          <SearchLocationBar />
        </div>
      </header>

      <OnboardingModal
        isOpen={showOnboarding}
        onClose={handleOnboardingSkip}
        onComplete={handleOnboardingComplete}
      />
    </>
  );
};

export default Header;