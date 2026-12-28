'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Lock, Radio, ShieldAlert, Cpu } from 'lucide-react';
import { triggerAura } from '@/lib/aura';

type ProjectCategory = 'all' | 'pki' | 'soc' | 'iot' | 'ai';

const FILTER_PILLS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Projects (4)' },
  { id: 'pki', label: 'Crypto' },
  { id: 'soc', label: 'Wazuh' },
  { id: 'iot', label: 'Hardware IoT' },
  { id: 'ai', label: 'Embedded' },
];

const SOC_LAB_FILES: { file: string; slug?: string; size: string; planned?: boolean }[] = [
  { file: '01-deploy-wazuh-server.md', slug: '01-deploy-wazuh-server', size: '10.4kb' },
  { file: '02-connect-agents-and-sysmon.md', slug: '02-connect-agents-and-sysmon', size: '12.4kb' },
  { file: '03-generate-and-read-telemetry.md', slug: '03-generate-and-read-telemetry', size: '14.4kb' },
  { file: '04-build-dashboard.md', slug: '04-build-dashboard', size: '16.4kb' },
  { file: '05-recon-web-waf-wazuh.md', slug: '05-recon-web-waf-wazuh', size: '18.4kb' },
  { file: '06-active-response-and-soar.md', size: 'PLANNED', planned: true },
  { file: '07-threat-hunting-playbooks.md', size: 'PLANNED', planned: true },
];

export default function ProjectShowcaseBento() {
  const [category, setCategory] = useState<ProjectCategory>('all');
  const [egovTampered, setEgovTampered] = useState(false);
  const [rfPulseKey, setRfPulseKey] = useState(0);

  const showRfid = category === 'all' || category === 'iot';
  const showEgov = category === 'all' || category === 'pki';
  const showWazuh = category === 'all' || category === 'soc';
  const showFallguard = category === 'all' || category === 'ai';

  return (
    <div className="space-y-8">
      {/* Sliding Pill Filter Bar (recent.design style) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter projects by domain"
          className="flex flex-wrap items-center gap-2 font-mono text-xs"
        >
          {FILTER_PILLS.map((pill) => {
            const active = category === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(pill.id)}
                className={`relative px-3.5 py-2 border-2 border-[var(--border-ink)] uppercase tracking-wider cursor-pointer transition-colors ${
                  active
                    ? 'text-white font-bold'
                    : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="project-filter-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 bg-[var(--accent)] z-0"
                  />
                )}
                <span className="relative z-10">{pill.label}</span>
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
          INTERACTIVE LABS · CLICK TO EXPLORE
        </span>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* 1. RFID VAULT (6 cols — switches to balanced compact horizontal split when filtered solo) */}
        {showRfid && (
          <motion.div
            id="sec-rfid"
            layout
            initial={{ opacity: 0.45, y: 16, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.06 }}
            transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
            className={`${
              category === 'iot'
                ? 'lg:col-span-12 max-w-[960px] mx-auto w-full lg:flex-row lg:items-center lg:gap-9'
                : 'lg:col-span-6 flex-col justify-between'
            } studio-card studio-card-interactive p-6 sm:p-7 flex flex-col gap-6 scroll-mt-24`}
          >
            <div className={`space-y-4 ${category === 'iot' ? 'lg:w-[48%]' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 bg-[var(--accent-amber)] text-[#0e0e11] border-2 border-[#0e0e11] font-mono text-[10px] font-black uppercase tracking-wider">
                  IOT HARDWARE // 13.56MHZ
                </span>
                <Link
                  href="/projects/rfid"
                  className="studio-btn px-3 py-1.5 bg-[var(--surface-2)] text-[var(--ink)] font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1"
                >
                  <span>Open Lab</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>

              <div>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)] tracking-tight">
                  IoT RFID Vault
                </h3>
                <p className="mt-2 text-sm text-[var(--ink-muted)] leading-relaxed">
                  Dual-core ESP32 FreeRTOS attendance terminal with 13.56MHz MIFARE 1K reader,
                  offline RAM queue buffering, and FastAPI ACID Mutex concurrency locks.
                </p>
              </div>
            </div>

            {/* Interactive Tactile Smart Card with Concentric RF Pulse (compact proportions even when solo) */}
            <div
              onMouseEnter={() => setRfPulseKey((k) => k + 1)}
              className={`relative w-full ${
                category === 'iot' ? 'lg:w-[52%] max-w-[430px] mx-auto lg:ml-auto' : 'max-w-[480px] mx-auto'
              }`}
            >
              <Link
                href="/projects/rfid"
                className="group relative block w-full aspect-[1.68/1] bg-[#0e0e11] text-white border-2 border-[var(--border-ink)] shadow-[5px_5px_0_var(--accent-amber)] p-5 sm:p-6 flex flex-col justify-between overflow-hidden cursor-pointer"
              >
                {/* Animated Concentric 13.56MHz RF Waves */}
                <div
                  key={rfPulseKey}
                  aria-hidden="true"
                  className="absolute -right-8 -top-8 w-36 h-36 pointer-events-none"
                >
                  <span
                    className="absolute inset-0 rounded-full border-2 border-[#ffb800]/50"
                    style={{ animation: 'rfWave 1.8s ease-out infinite' }}
                  />
                  <span
                    className="absolute inset-4 rounded-full border-2 border-[#4f46e5]/60"
                    style={{ animation: 'rfWave 1.8s ease-out 0.45s infinite' }}
                  />
                </div>

                <div className="flex items-start justify-between relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-7 rounded border-2 border-[#ffb800] bg-[#ffb800]/20 flex items-center justify-center">
                      <div className="w-4 h-3 border border-[#ffb800] rounded-xs" />
                    </div>
                    <Radio size={18} className="text-[#ffb800] group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-[10px] tracking-widest text-zinc-400 block">MIFARE 1K</span>
                    <span className="text-xs text-[#b8ff3b] font-bold">13.56 MHz</span>
                  </div>
                </div>

                <div className="relative z-10 my-auto">
                  <span className="text-[9px] font-mono tracking-[0.2em] text-zinc-400 uppercase block mb-1">
                    CARD SERIAL NUMBER (UID)
                  </span>
                  <div className="font-mono text-xl sm:text-2xl font-black tracking-[0.16em] text-white group-hover:text-[#ffb800] transition-colors">
                    E2 : 4A : 8B : 1C
                  </div>
                </div>

                <div className="flex items-end justify-between relative z-10 pt-3 border-t border-white/15 gap-2 font-mono">
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-white tracking-wider">AN PHAN</div>
                    <div className="text-[10px] text-zinc-400">ID: AP-991-LAB</div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#b8ff3b] text-[#0e0e11] text-[10px] font-black uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0e0e11] animate-pulse" />
                    VERIFIED
                  </span>
                </div>
              </Link>
            </div>
          </motion.div>
        )}

        {/* 2. E-GOV SIGNATURE (6 cols — balanced solo horizontal split) */}
        {showEgov && (
          <motion.div
            id="sec-egov"
            layout
            initial={{ opacity: 0.45, y: 16, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.06 }}
            transition={{ duration: 0.46, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            data-tampered={egovTampered ? 'true' : 'false'}
            className={`${
              category === 'pki'
                ? 'lg:col-span-12 max-w-[1000px] mx-auto w-full lg:flex-row lg:items-center lg:gap-9'
                : 'lg:col-span-6 flex-col justify-between'
            } studio-card studio-card-interactive p-6 sm:p-7 flex flex-col gap-6 scroll-mt-24`}
          >
            <div className={`space-y-4 ${category === 'pki' ? 'lg:w-[46%]' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 bg-[var(--accent)] text-white border-2 border-[#0e0e11] font-mono text-[10px] font-black uppercase tracking-wider">
                  APPLIED CRYPTO // PADES-B-LT
                </span>
                <Link
                  href="/projects/e-gov"
                  className="studio-btn px-3 py-1.5 bg-[var(--surface-2)] text-[var(--ink)] font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1"
                >
                  <span>Open Testbench</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>

              <div>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)] tracking-tight">
                  e-Gov Digital Signature
                </h3>
                <p className="mt-2 text-sm text-[var(--ink-muted)] leading-relaxed">
                  Zero-Trust PDF signing isolating ECDSA P-256 keys inside SoftHSM2 over a 5-zone
                  mTLS Docker network with RFC 3161 TSA &amp; WORM audit chain.
                </p>
              </div>
            </div>

            {/* Interactive 1-Byte Tamper Lab (Clean Sibling Button + Link) */}
            <motion.div
              animate={egovTampered ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              className={`relative border-2 border-[var(--border-ink)] p-4 sm:p-5 transition-colors overflow-hidden ${
                category === 'pki' ? 'lg:w-[54%] max-w-[520px] w-full lg:ml-auto' : ''
              } ${
                egovTampered
                  ? 'bg-red-50 dark:bg-red-950/35 shadow-[5px_5px_0_#ef4444]'
                  : 'bg-[var(--surface-2)] shadow-[5px_5px_0_var(--shadow-color)]'
              }`}
            >
              {/* Spring-Slammed Stamp Overlay when tampered */}
              <AnimatePresence>
                {egovTampered && (
                  <motion.div
                    initial={{ scale: 2.1, opacity: 0, rotate: -18 }}
                    animate={{ scale: 1, opacity: 1, rotate: -8 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                    className="absolute right-4 bottom-14 z-20 pointer-events-none px-3 py-1 border-2 border-red-600 bg-red-600 text-white font-mono text-[11px] font-black uppercase tracking-widest shadow-[3px_3px_0_#0e0e11]"
                  >
                    CWE-345 TAMPERED
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Top Ribbon + Interactive Button */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-[var(--border-ink)]">
                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  <Lock size={13} className={egovTampered ? 'text-red-500' : 'text-[var(--accent)]'} />
                  <span className={egovTampered ? 'text-red-600 dark:text-red-400' : 'text-[var(--ink)]'}>
                    {egovTampered ? 'DIGEST MISMATCH' : 'HSM SLOT 0x02 SEALED'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next = !egovTampered;
                    setEgovTampered(next);
                    triggerAura(
                      next ? -9999 : 1000,
                      next
                        ? '1-byte PDF tampering detected! Tracing IP...'
                        : 'Restored valid byte 0x4A. Integrity verified!',
                      next ? '🚨' : '🛡️'
                    );
                  }}
                  className={`studio-btn px-3 py-1 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                    egovTampered
                      ? 'bg-[#ef4444] text-white'
                      : 'bg-[var(--surface)] text-[var(--ink)]'
                  }`}
                >
                  {egovTampered ? 'Restore 0x4A' : 'Tamper 1 Byte'}
                </button>
              </div>

              {/* Hex Strip */}
              <div className="py-3.5 space-y-2.5 font-mono text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                  <span>DECREE_2026_signed.pdf</span>
                  <span>/ByteRange [0 18420 51188 14902]</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[var(--surface)] border border-[var(--border-ink)]">
                  <span className="text-[11px] text-[var(--ink-muted)]">0x047F0</span>
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 bg-[var(--surface-2)] border border-[var(--border-subtle)]">25</span>
                    <span className="px-1.5 py-0.5 bg-[var(--surface-2)] border border-[var(--border-subtle)]">50</span>
                    <span className="px-1.5 py-0.5 bg-[var(--surface-2)] border border-[var(--border-subtle)]">44</span>
                    <span
                      className={`px-2 py-0.5 font-black border-2 transition-all ${
                        egovTampered
                          ? 'bg-red-500 text-white border-[#0e0e11] scale-110'
                          : 'bg-[var(--accent-lime)] text-[#0e0e11] border-[#0e0e11]'
                      }`}
                    >
                      {egovTampered ? 'FF' : '4A'}
                    </span>
                    <span className="px-1.5 py-0.5 bg-[var(--surface-2)] border border-[var(--border-subtle)]">2D</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[var(--ink-muted)] shrink-0">SHA-256</span>
                  <span
                    className={`font-bold truncate ${
                      egovTampered ? 'text-red-600 dark:text-red-400' : 'text-[var(--accent)]'
                    }`}
                  >
                    {egovTampered
                      ? 'e3b0c44298fc1c14...7852b855'
                      : '8f434346648f6b96...dc327aa4'}
                  </span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between font-mono text-[11px]">
                <span className="text-[var(--ink-muted)]">CITIZEN_01 // WORM #0042</span>
                <Link
                  href="/projects/e-gov"
                  className="font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                >
                  <span>Inspect 5 Zones</span>
                  <ArrowUpRight size={12} />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* 3. WAZUH HOME SOC LAB (7 cols — Tactile CRT Console inspired by trbn.design) */}
        {showWazuh && (
          <motion.div
            id="sec-topic"
            layout
            initial={{ opacity: 0.45, y: 16, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.06 }}
            transition={{ duration: 0.46, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className={`${
              category === 'soc' ? 'lg:col-span-12 max-w-[1040px] mx-auto w-full' : 'lg:col-span-7'
            } console-chassis p-6 sm:p-7 flex flex-col justify-between gap-5 scroll-mt-24`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-1 bg-[#4ade80] text-[#0e0e11] border-2 border-[#0e0e11] font-mono text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                  <ShieldAlert size={12} />
                  <span>WAZUH + SURICATA + WAF</span>
                </span>
                <h3 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)] tracking-tight">
                  Wazuh Home SOC Lab
                </h3>
                <p className="mt-1.5 text-sm text-[var(--ink-muted)] max-w-2xl">
                  Multi-layer Cyber Kill Chain telemetry inside an isolated VMware network: Nmap
                  recon, DVWA exploit, C2 polling &amp; CSV exfiltration correlated in Wazuh SIEM.
                </p>
              </div>

              <Link
                href="/soc-lab/05-recon-web-waf-wazuh"
                className="studio-btn px-3.5 py-2 bg-[var(--accent)] text-white font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
              >
                <span>Part 05 Kill Chain</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>

            {/* Inset CRT Screen Chassis (trbn.design hardware frame) */}
            <div className="relative bg-[#0a0c12] text-[#f5f5f7] border-2 border-[#0e0e11] rounded-lg overflow-hidden">
              <div className="crt-scanlines absolute inset-0 pointer-events-none opacity-45 z-10" />
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#141722] border-b border-[#2b2e3d] font-mono text-[11px] text-zinc-400">
                <span>~/projects/home-soc-lab</span>
                <span className="text-[#4ade80] font-bold">● 5 MODULES LIVE</span>
              </div>

              <div className="divide-y divide-white/10 font-mono text-xs sm:text-sm relative z-20">
                {SOC_LAB_FILES.map((item, i) =>
                  item.planned ? (
                    <div
                      key={item.file}
                      aria-disabled="true"
                      className="flex items-center justify-between gap-3 px-4 py-2.5 opacity-45 select-none"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="text-zinc-500">[{String(i + 1).padStart(2, '0')}]</span>
                        <span className="truncate">{item.file}</span>
                      </span>
                      <span className="px-2 py-0.5 border border-white/20 text-[10px] shrink-0">
                        {item.size}
                      </span>
                    </div>
                  ) : (
                    <Link
                      key={item.file}
                      href={`/soc-lab/${item.slug}`}
                      className="group flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#4ade80]/10 transition-colors"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="text-zinc-500 group-hover:text-[#4ade80]">
                          [{String(i + 1).padStart(2, '0')}]
                        </span>
                        <span className="truncate text-zinc-200 group-hover:text-white">
                          {item.file}
                        </span>
                      </span>
                      <span className="text-[11px] text-zinc-400 group-hover:text-[#4ade80] shrink-0 inline-flex items-center gap-1">
                        <span>{item.size}</span>
                        <ArrowUpRight size={12} />
                      </span>
                    </Link>
                  )
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* 4. FALLGUARD SPATIAL CARE (5 cols) */}
        {showFallguard && (
          <motion.div
            id="sec-fallguard"
            layout
            initial={{ opacity: 0.45, y: 16, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.06 }}
            transition={{ duration: 0.46, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className={`${
              category === 'ai' ? 'lg:col-span-12 max-w-[960px] mx-auto w-full' : 'lg:col-span-5'
            } studio-card studio-card-interactive p-6 sm:p-7 flex flex-col justify-between gap-5 scroll-mt-24`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 bg-[var(--accent-pink)] text-white border-2 border-[#0e0e11] font-mono text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                  <Cpu size={12} />
                  <span>EMBEDDED // MMWAVE RADAR</span>
                </span>
                <Link
                  href="/projects/fallguard"
                  className="studio-btn px-3 py-1.5 bg-[var(--surface-2)] text-[var(--ink)] font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1"
                >
                  <span>Dossier</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)] tracking-tight">
                FallGuard System
              </h3>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Privacy-first elderly fall detection combining YOLOv8m-Pose, 24GHz mmWave Radar,
                dual-axis MG996R servos, and Tailscale Mesh VPN.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
              {[
                { step: '01', title: 'Edge Sensing', spec: 'ESP32-CAM + LD2450' },
                { step: '02', title: 'Pose Engine', spec: 'YOLOv8m + BoT-SORT' },
                { step: '03', title: 'Kinematics', spec: '2x MG996R Pan/Tilt' },
                { step: '04', title: 'Private Access', spec: 'Tailscale + Telegram' },
              ].map((s) => (
                <div
                  key={s.step}
                  className="p-3 bg-[var(--surface-2)] border-2 border-[var(--border-ink)] space-y-1"
                >
                  <div className="flex items-center justify-between text-[10px] text-[var(--accent)] font-bold">
                    <span>STAGE {s.step}</span>
                    <span className="text-[#16a34a] dark:text-[#4ade80]">● OK</span>
                  </div>
                  <div className="font-sans font-bold text-sm text-[var(--ink)]">{s.title}</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">{s.spec}</div>
                </div>
              ))}
            </div>

            <Link
              href="/projects/fallguard"
              className="peel-sticker studio-btn w-full py-2.5 px-4 bg-[var(--surface)] text-[var(--ink)] font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-between"
            >
              <span>Inspect Lab &amp; Architecture</span>
              <ArrowUpRight size={15} />
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
