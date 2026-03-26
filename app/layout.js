import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/Header";
import { ConvexClientProvider } from "./ConvexClientProvider";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Toaster } from "sonner";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata = {
  title: "Spott — Discover & Create Amazing Events",
  description: "Whether you're hosting or attending, Spott makes every event unforgettable.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${geist.variable} ${geistMono.variable}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <ClerkProvider appearance={{ theme: dark }}>
            <ConvexClientProvider>

              {/* ── global styles ── */}
              <style>{`
                *, *::before, *::after { box-sizing: border-box; }

                body {
                  margin: 0;
                  background: #06060c;
                  color: #fff;
                  font-family: 'DM Sans', var(--font-geist), sans-serif;
                  -webkit-font-smoothing: antialiased;
                  -moz-osx-font-smoothing: grayscale;
                  min-height: 100vh;
                  overflow-x: hidden;
                }

                /* ── persistent background ── */
                body::before {
                  content: '';
                  position: fixed; inset: 0; z-index: -2;
                  background:
                    radial-gradient(ellipse 70% 50% at 10% 10%, rgba(99,102,241,0.13) 0%, transparent 60%),
                    radial-gradient(ellipse 55% 45% at 90% 80%, rgba(249,115,22,0.09) 0%, transparent 55%),
                    radial-gradient(ellipse 60% 40% at 50% 100%, rgba(168,85,247,0.08) 0%, transparent 50%),
                    #06060c;
                  pointer-events: none;
                }

                /* subtle grid */
                body::after {
                  content: '';
                  position: fixed; inset: 0; z-index: -1;
                  background-image:
                    linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px);
                  background-size: 64px 64px;
                  mask-image: radial-gradient(ellipse 100% 60% at 50% 0%, black 0%, transparent 100%);
                  pointer-events: none;
                }

                /* ── main ── */
                .spott-main {
                  position: relative;
                  min-height: 100vh;
                  max-width: 1280px;
                  margin: 0 auto;
                  padding: 140px 32px 0;
                }

                @media (max-width: 768px) {
                  .spott-main { padding: 160px 20px 0; }
                }

                /* ── footer ── */
                .spott-footer {
                  position: relative;
                  margin-top: 80px;
                  padding: 40px 0 32px;
                  border-top: 1px solid rgba(255,255,255,0.07);
                }
                .spott-footer::before {
                  content: '';
                  position: absolute; top: -1px; left: 10%; right: 10%;
                  height: 1px;
                  background: linear-gradient(90deg,
                    transparent,
                    rgba(99,102,241,0.5) 40%,
                    rgba(168,85,247,0.5) 60%,
                    transparent
                  );
                }
                .spott-footer-inner {
                  display: flex; align-items: center;
                  justify-content: space-between; flex-wrap: wrap;
                  gap: 16px;
                }
                .spott-footer-logo {
                  font-family: 'Bebas Neue', sans-serif;
                  font-size: 22px; letter-spacing: 0.1em;
                  color: rgba(255,255,255,0.25);
                  text-decoration: none;
                  transition: color 0.2s;
                }
                .spott-footer-logo span { color: rgba(99,102,241,0.6); }
                .spott-footer-logo:hover { color: rgba(255,255,255,0.55); }

                .spott-footer-links {
                  display: flex; align-items: center; gap: 24px;
                }
                .spott-footer-link {
                  font-size: 12px;
                  font-family: 'DM Mono', monospace;
                  letter-spacing: 0.06em;
                  color: rgba(255,255,255,0.22);
                  text-decoration: none;
                  transition: color 0.2s;
                  text-transform: uppercase;
                }
                .spott-footer-link:hover { color: rgba(255,255,255,0.55); }

                .spott-footer-credit {
                  font-size: 12px;
                  font-family: 'DM Mono', monospace;
                  color: rgba(255,255,255,0.18);
                  letter-spacing: 0.05em;
                }
                .spott-footer-credit span {
                  color: rgba(239,68,68,0.55);
                }

                /* ── sonner toast overrides — match dark theme ── */
                [data-sonner-toaster] {
                  font-family: 'DM Sans', sans-serif !important;
                }
              `}</style>

              <Header />

              <main className="spott-main">
                {children}

                {/* Footer */}
                <footer className="spott-footer">
                  <div className="spott-footer-inner">
                    <a href="/" className="spott-footer-logo">
                      SPOTT<span>*</span>
                    </a>

                    <div className="spott-footer-links">
                      <a href="/explore" className="spott-footer-link">Explore</a>
                      <a href="/create-event" className="spott-footer-link">Create</a>
                      <a href="/my-events" className="spott-footer-link">My Events</a>
                      <a href="/my-tickets" className="spott-footer-link">Tickets</a>
                    </div>

                    <p className="spott-footer-credit">
                      Made with <span>♥</span> by Spott
                    </p>
                  </div>
                </footer>
              </main>

              <Toaster
                richColors
                theme="dark"
                toastOptions={{
                  style: {
                    background: "rgba(15,15,28,0.92)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#fff",
                    backdropFilter: "blur(16px)",
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "14px",
                  },
                }}
              />

            </ConvexClientProvider>
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}