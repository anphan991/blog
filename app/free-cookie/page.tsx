'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';

function FreeCookieContent() {
  const searchParams = useSearchParams();
  const autoActivated = searchParams.get('auto') === '1';
  const [manualActivated, setManualActivated] = useState(false);
  const activated = manualActivated || autoActivated;

  return (
    <div className="min-h-[100dvh] w-full bg-black flex items-center justify-center font-mono overflow-hidden relative z-[50]">
      {/* === 1. MOBILE VIEW (Instant local GIF) === */}
      <div className="flex md:hidden w-full min-h-[100dvh] flex-col items-center justify-center p-6 text-center bg-black">
        <div className="mb-6 text-lime-500 text-[10px] animate-pulse tracking-widest">
          [SYSTEM] PAYLOAD_DELIVERED
        </div>

        <div className="w-full max-w-[350px] aspect-square relative rounded-xl overflow-hidden border border-zinc-800 shadow-[0_0_30px_rgba(59,130,246,0.2)] bg-zinc-900">
          <Image
            src="/rickroll.gif"
            alt="Rickroll Mobile"
            fill
            unoptimized
            priority
            className="object-cover"
          />
        </div>

        <p className="mt-8 text-zinc-500 text-[9px] uppercase">You got the cookie 🍪</p>
        <Link
          href="/"
          className="mt-4 text-blue-400 text-[10px] underline hover:text-blue-300 transition-colors"
        >
          ./back_to_safety
        </Link>
      </div>

      {/* === 2. DESKTOP VIEW === */}
      <div className="hidden md:flex w-full min-h-[100dvh] items-center justify-center relative">
        <Link
          href="/"
          className="fixed top-5 right-5 z-30 px-3 py-1.5 border border-white/15 bg-black/70 text-zinc-300 hover:text-lime-400 hover:border-lime-400 text-[10px] uppercase tracking-widest transition-colors"
        >
          [ ESC ] ./back_to_safety
        </Link>

        {!activated ? (
          <button
            type="button"
            onClick={() => setManualActivated(true)}
            className="flex flex-col items-center justify-center space-y-6 cursor-pointer group bg-transparent border-0"
          >
            <div className="w-16 h-16 border-2 border-lime-500 rounded-full flex items-center justify-center animate-bounce">
              <div className="w-3 h-3 bg-lime-500 rounded-full" />
            </div>
            <div className="text-center">
              <h1 className="text-white text-2xl font-bold mb-2 tracking-tighter group-hover:text-lime-400 transition-colors">
                FREE_COOKIE.exe
              </h1>
              <p className="text-lime-500 text-xs uppercase tracking-widest opacity-70">
                Click to decrypt payload
              </p>
            </div>
            <div className="px-6 py-2 border border-white/10 group-hover:border-lime-500 transition-all text-zinc-400 text-[10px] group-hover:text-lime-500">
              [ Go on, press it ]
            </div>
          </button>
        ) : (
          <div className="w-full h-[100dvh] relative">
            <iframe
              src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&enablejsapi=1"
              title="Rickroll PC"
              className="absolute inset-0 w-full h-full pointer-events-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
            <div className="absolute inset-0 bg-transparent z-10" />
            <div className="absolute top-5 left-5 text-[10px] text-lime-500/70 uppercase tracking-tighter z-20 pointer-events-none">
              [ SYSTEM COMPROMISED ]
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function FreeCookiePage() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-black" />}>
      <FreeCookieContent />
    </Suspense>
  );
}
