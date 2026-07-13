import React, { useState } from 'react';
import { useDraggableBadge } from '../hooks/useDraggableBadge';
import { motion, AnimatePresence } from 'framer-motion';
import type { AnalysisResult } from '../types';
import { TIER_CONFIG } from '../utils/riskTier';
import TrustScoreRing from './TrustScoreRing';
import RiskBanner from './RiskBanner';
import AIAnalysisCard from './AIAnalysisCard';
import TechnicalDetailsAccordion from './TechnicalDetailsAccordion';

const Z = 2147483647;

// ─── Shared styles ────────────────────────────────────────────────────────────

const BASE_FONT: React.CSSProperties = {
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif",
};

function glassCard(borderColor: string, glowColor: string): React.CSSProperties {
  return {
    background: 'rgba(8, 10, 22, 0.93)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: `1.5px solid ${borderColor}`,
    borderRadius: 16,
    boxShadow: `0 0 0 1px rgba(255,255,255,0.04) inset, 0 8px 32px rgba(0,0,0,0.6), 0 0 40px ${glowColor}`,
    ...BASE_FONT,
  };
}

// ─── Shield SVG ───────────────────────────────────────────────────────────────

function ShieldIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      <path
        d="M12 2L3 6v6c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V6L12 2z"
        fill={`${color}22`} stroke={color} strokeWidth="1.8" strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 4px ${color}88)` }}
      />
    </svg>
  );
}

// ─── Close button ─────────────────────────────────────────────────────────────

function CloseBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '50%', width: 26, height: 26,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'rgba(255,255,255,0.5)', fontSize: 14, cursor: 'pointer',
        lineHeight: 1, flexShrink: 0, transition: 'background 0.15s', fontFamily: 'inherit',
      }}
      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.13)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
    >×</button>
  );
}

// ─── Modal header ─────────────────────────────────────────────────────────────

function ModalHeader({ color, onClose }: { color: string; onClose: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <ShieldIcon color={color} size={26} />
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>CyberLens</div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.07em', marginTop: 1 }}>
            AI-POWERED WEBSITE TRUST ANALYZER
          </div>
        </div>
      </div>
      <CloseBtn onClick={onClose} />
    </div>
  );
}

// ─── Score row ────────────────────────────────────────────────────────────────

function ScoreRow({ result, color, rangeLabel }: { result: AnalysisResult; color: string; rangeLabel: string }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center',
      gap: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 12, padding: '14px 18px', flexShrink: 0,
    }}>
      <div>
        <p style={{ margin: '0 0 4px', fontSize: 10, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Trust Score
        </p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span style={{ fontSize: 30, fontWeight: 800, color, lineHeight: 1, textShadow: `0 0 16px ${color}88` }}>
            {result.trustScore}
          </span>
          <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.35)', fontWeight: 400 }}> / 100</span>
        </div>
      </div>
      <TrustScoreRing score={result.trustScore} tier={result.tier} size={80} />
      <div style={{ textAlign: 'right' }}>
        <p style={{ margin: '0 0 4px', fontSize: 10, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Risk Level
        </p>
        <p style={{ margin: '0 0 2px', fontSize: 18, fontWeight: 800, color, lineHeight: 1, textShadow: `0 0 12px ${color}88` }}>
          {TIER_CONFIG[result.tier].label}
        </p>
        <p style={{ margin: 0, fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>{rangeLabel}</p>
      </div>
    </div>
  );
}

// ─── Persistent badge ─────────────────────────────────────────────────────────

function PersistentBadge({ result, onClick }: { result: AnalysisResult; onClick: () => void }) {
  const { color, glow } = TIER_CONFIG[result.tier];
  const { pos, isDragging, onPointerDown, onPointerMove, onPointerUp } = useDraggableBadge(onClick);

  return (
    <motion.div
      key="persistent-badge"
      initial={{ opacity: 0, scale: 0.75 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.75 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        left: pos.x, top: pos.y,
        transform: 'translate(-50%, -50%)',
        zIndex: Z,
        cursor: isDragging ? 'grabbing' : 'grab',
        pointerEvents: 'auto',
        userSelect: 'none',
        touchAction: 'none',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      title="Drag to move · Click to reopen CyberLens"
    >
      <motion.div
        animate={{ boxShadow: isDragging
          ? [`0 0 20px ${glow}`, `0 0 20px ${glow}`]
          : [`0 0 10px ${glow}`, `0 0 20px ${glow}`, `0 0 10px ${glow}`]
        }}
        transition={{ duration: 2.4, repeat: isDragging ? 0 : Infinity, ease: 'easeInOut' }}
        style={{ ...glassCard(`${color}55`, glow), borderRadius: 50, padding: '10px 18px 10px 12px', display: 'flex', alignItems: 'center', gap: 9 }}
      >
        <ShieldIcon color={color} size={20} />
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>CyberLens</span>
          <span style={{ fontSize: 13, fontWeight: 800, color, textShadow: `0 0 8px ${color}` }}>
            {result.trustScore} / 100
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Modal shell ──────────────────────────────────────────────────────────────

interface ModalShellProps {
  color: string; glow: string; motionProps: object;
  header: React.ReactNode; scrollContent: React.ReactNode; footer: React.ReactNode;
  topAccent?: boolean;
}

function ModalShell({ color, glow, motionProps, header, scrollContent, footer, topAccent }: ModalShellProps) {
  return (
    <motion.div
      {...motionProps}
      style={{
        ...glassCard(`${color}50`, glow),
        width: '100%', maxWidth: 420, margin: '0 16px',
        display: 'flex', flexDirection: 'column',
        maxHeight: 'calc(100vh - 48px)',
        position: 'relative', overflow: 'hidden', pointerEvents: 'auto',
      }}
    >
      {topAccent && (
        <div style={{
          position: 'absolute', top: -1, left: -1, right: -1, height: 3,
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
          borderRadius: '16px 16px 0 0', boxShadow: `0 0 20px ${color}`, zIndex: 1,
        }} />
      )}
      <div style={{ padding: '22px 22px 0', flexShrink: 0 }}>{header}</div>
      <div style={{ overflowY: 'auto', flex: 1, padding: '14px 22px 0', scrollbarWidth: 'thin', scrollbarColor: `${color}40 transparent` }}>
        <style>{`.cl-scroll::-webkit-scrollbar{width:4px}.cl-scroll::-webkit-scrollbar-track{background:transparent}.cl-scroll::-webkit-scrollbar-thumb{background:${color}50;border-radius:4px}`}</style>
        <div className="cl-scroll" style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 14 }}>
          {scrollContent}
        </div>
      </div>
      <div style={{ padding: '0 22px 20px', flexShrink: 0, background: 'rgba(8,10,22,0.6)', backdropFilter: 'blur(8px)' }}>
        {footer}
      </div>
    </motion.div>
  );
}

// ─── Lightning overlay ────────────────────────────────────────────────────────

function LightningOverlay() {
  return (
    <motion.div
      initial={{ opacity: 1 }} animate={{ opacity: [1, 0.8, 0.3, 0] }}
      transition={{ duration: 0.75, times: [0, 0.3, 0.7, 1], ease: 'easeOut' }}
      style={{ position: 'fixed', inset: 0, zIndex: Z - 2, pointerEvents: 'none', overflow: 'hidden' }}
    >
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, rgba(239,68,68,0.18) 0%, transparent 65%)' }} />
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
        <motion.polyline points="60,0 30,120 70,110 20,280 80,265 10,420" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.9 }} animate={{ pathLength: 1, opacity: [0.9, 0.6, 0] }} transition={{ duration: 0.55, ease: 'easeOut' }}
          style={{ filter: 'drop-shadow(0 0 8px #ef4444) drop-shadow(0 0 16px #ef444488)' }} />
        <motion.polyline points="740,0 770,140 720,130 780,300 710,285 760,450" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.9 }} animate={{ pathLength: 1, opacity: [0.9, 0.6, 0] }} transition={{ duration: 0.55, ease: 'easeOut', delay: 0.05 }}
          style={{ filter: 'drop-shadow(0 0 8px #ef4444) drop-shadow(0 0 16px #ef444488)' }} />
        <motion.polyline points="380,0 350,80 395,72 340,200" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.7 }} animate={{ pathLength: 1, opacity: [0.7, 0.4, 0] }} transition={{ duration: 0.45, ease: 'easeOut', delay: 0.08 }}
          style={{ filter: 'drop-shadow(0 0 6px #ef4444)' }} />
        <motion.polyline points="120,600 90,480 140,492 80,360" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.7 }} animate={{ pathLength: 1, opacity: [0.7, 0.4, 0] }} transition={{ duration: 0.45, ease: 'easeOut', delay: 0.1 }}
          style={{ filter: 'drop-shadow(0 0 6px #ef4444)' }} />
      </svg>
    </motion.div>
  );
}

// ─── Safe badge (Tier 1) ──────────────────────────────────────────────────────

function SafeBadge({ result, onClick }: { result: AnalysisResult; onClick: () => void }) {
  const { color, glow } = TIER_CONFIG.safe;
  const { pos, isDragging, onPointerDown, onPointerMove, onPointerUp } = useDraggableBadge(onClick);

  return (
    <motion.div
      key="safe-badge"
      initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.75 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        left: pos.x, top: pos.y,
        transform: 'translate(-50%, -50%)',
        zIndex: Z,
        cursor: isDragging ? 'grabbing' : 'grab',
        pointerEvents: 'auto',
        userSelect: 'none',
        touchAction: 'none',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      title="Drag to move · Click to view CyberLens analysis"
    >
      <motion.div
        animate={{ boxShadow: isDragging
          ? [`0 0 22px ${glow}`, `0 0 22px ${glow}`]
          : [`0 0 12px ${glow}`, `0 0 22px ${glow}`, `0 0 12px ${glow}`]
        }}
        transition={{ duration: 2.4, repeat: isDragging ? 0 : Infinity, ease: 'easeInOut' }}
        style={{ ...glassCard(`${color}50`, glow), borderRadius: 50, padding: '10px 18px 10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}
      >
        <ShieldIcon color={color} size={20} />
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.75)' }}>CyberLens</span>
          <span style={{ fontSize: 13, fontWeight: 800, color, textShadow: `0 0 8px ${color}` }}>{result.trustScore} / 100</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Safe modal (Tier 1 expanded) ─────────────────────────────────────────────

function SafeModal({ result, onMinimize }: { result: AnalysisResult; onMinimize: () => void }) {
  const { color, glow } = TIER_CONFIG.safe;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: Z, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(5px)', pointerEvents: 'auto' }}>
      <ModalShell
        color={color} glow={glow}
        motionProps={{ initial: { opacity: 0, scale: 0.9, y: 16 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
        header={<ModalHeader color={color} onClose={onMinimize} />}
        scrollContent={<><ScoreRow result={result} color={color} rangeLabel="80 - 100" /><RiskBanner tier="safe" /><AIAnalysisCard explanation={result.aiExplanation} /><TechnicalDetailsAccordion result={result} accentColor={color} /></>}
        footer={
          <button onClick={onMinimize} style={{ width: '100%', marginTop: 14, padding: '11px', borderRadius: 10, background: `${color}20`, border: `1.5px solid ${color}60`, color, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.2s' }}
            onMouseEnter={e => (e.currentTarget.style.background = `${color}35`)} onMouseLeave={e => (e.currentTarget.style.background = `${color}20`)}>
            Looks Good
          </button>
        }
      />
    </div>
  );
}

// ─── Caution card (Tier 2) ────────────────────────────────────────────────────

function CautionCard({ result, onMinimize }: { result: AnalysisResult; onMinimize: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const { color, glow } = TIER_CONFIG.caution;

  if (expanded) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: Z, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(5px)', pointerEvents: 'auto' }}>
        <ModalShell
          color={color} glow={glow}
          motionProps={{ initial: { opacity: 0, scale: 0.9, y: 16 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
          header={<ModalHeader color={color} onClose={onMinimize} />}
          scrollContent={<><ScoreRow result={result} color={color} rangeLabel="60 - 79" /><RiskBanner tier="caution" /><AIAnalysisCard explanation={result.aiExplanation} /><TechnicalDetailsAccordion result={result} accentColor={color} /></>}
          footer={
            <button onClick={onMinimize} style={{ width: '100%', marginTop: 14, padding: '11px', borderRadius: 10, background: `${color}20`, border: `1.5px solid ${color}60`, color, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.background = `${color}35`)} onMouseLeave={e => (e.currentTarget.style.background = `${color}20`)}>
              Continue to Website
            </button>
          }
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 48 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 48 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      style={{ position: 'fixed', bottom: 24, right: 24, zIndex: Z, pointerEvents: 'auto' }}
    >
      <div style={{ ...glassCard(`${color}45`, glow), borderRadius: 14, width: 300, padding: '14px 16px', display: 'grid', gridTemplateColumns: 'auto 1fr', gridTemplateRows: 'auto auto auto', gap: '6px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, gridColumn: 1 }}>
          <ShieldIcon color={color} size={18} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.85)', lineHeight: 1.2 }}>CyberLens</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>Score ↓ Caution</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gridColumn: 2 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color, textShadow: `0 0 8px ${color}` }}>Use Caution</span>
          <CloseBtn onClick={onMinimize} />
        </div>
        <div style={{ gridColumn: 1, display: 'flex', alignItems: 'baseline', gap: 2, marginTop: 2 }}>
          <span style={{ fontSize: 32, fontWeight: 800, color, lineHeight: 1, textShadow: `0 0 14px ${color}88` }}>{result.trustScore}</span>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}> / 100</span>
        </div>
        <div style={{ gridColumn: 2, display: 'flex', alignItems: 'center' }}>
          <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>This website may expose your information to potential risks.</p>
        </div>
        <div style={{ gridColumn: '1 / -1', marginTop: 4 }}>
          <button
            onClick={() => setExpanded(true)}
            style={{ width: '100%', padding: '9px 0', background: `${color}18`, border: `1px solid ${color}50`, borderRadius: 8, color, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'background 0.2s' }}
            onMouseEnter={e => (e.currentTarget.style.background = `${color}30`)} onMouseLeave={e => (e.currentTarget.style.background = `${color}18`)}
          >Review Details <span>→</span></button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Risky modal (Tier 3) ─────────────────────────────────────────────────────

function RiskyModal({ result, onMinimize }: { result: AnalysisResult; onMinimize: () => void }) {
  const { color, glow } = TIER_CONFIG.risky;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: Z, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', pointerEvents: 'auto' }}>
      <ModalShell
        color={color} glow={glow}
        motionProps={{ initial: { opacity: 0, scale: 0.86, y: 20 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] } }}
        header={<ModalHeader color={color} onClose={onMinimize} />}
        scrollContent={<><ScoreRow result={result} color={color} rangeLabel="40 - 59" /><RiskBanner tier="risky" /><AIAnalysisCard explanation={result.aiExplanation} /><TechnicalDetailsAccordion result={result} accentColor={color} /></>}
        footer={
          <button onClick={onMinimize} style={{ width: '100%', marginTop: 14, padding: '12px', borderRadius: 10, background: `${color}20`, border: `1.5px solid ${color}65`, color, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 18, paddingRight: 18, transition: 'background 0.2s' }}
            onMouseEnter={e => (e.currentTarget.style.background = `${color}35`)} onMouseLeave={e => (e.currentTarget.style.background = `${color}20`)}>
            <span>Proceed Carefully</span><span style={{ fontSize: 16, opacity: 0.7 }}>→</span>
          </button>
        }
      />
    </div>
  );
}

// ─── Dangerous modal (Tier 4) ─────────────────────────────────────────────────

function DangerousModal({ result, onMinimize }: { result: AnalysisResult; onMinimize: () => void }) {
  const { color, glow } = TIER_CONFIG.dangerous;
  return (
    <>
      <LightningOverlay />
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}
        style={{ position: 'fixed', inset: 0, zIndex: Z - 1, background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', inset: 0, zIndex: Z, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
        <ModalShell
          color={color} glow={glow} topAccent
          motionProps={{ initial: { opacity: 0, scale: 0.82, y: 24 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1], delay: 0.15 } }}
          header={<ModalHeader color={color} onClose={onMinimize} />}
          scrollContent={<><ScoreRow result={result} color={color} rangeLabel="0 - 39" /><RiskBanner tier="dangerous" /><AIAnalysisCard explanation={result.aiExplanation} /><TechnicalDetailsAccordion result={result} accentColor={color} /></>}
          footer={
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onMinimize}
                style={{ padding: '13px', borderRadius: 10, background: `linear-gradient(135deg, ${color}cc, ${color}99)`, border: `1.5px solid ${color}`, color: '#fff', fontSize: 15, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: `0 0 20px ${color}66`, letterSpacing: '0.01em' }}>
                <span>Continue Anyway?</span><span style={{ fontSize: 16 }}>⚡</span>
              </motion.button>
              <p style={{ margin: 0, textAlign: 'center', fontSize: 11, color: `${color}aa`, letterSpacing: '0.02em' }}>CyberLens recommends caution.</p>
            </div>
          }
        />
      </div>
    </>
  );
}

// ─── Master orchestrator ──────────────────────────────────────────────────────

type ViewState = 'full' | 'minimized';
interface Props { result: AnalysisResult }

export default function CyberLensCard({ result }: Props) {
  const [view, setView] = useState<ViewState>(result.tier === 'safe' ? 'minimized' : 'full');

  const minimize = () => {
    console.log('[CyberLens] Closing popup');
    setView('minimized');
  };
  const restore = () => {
    console.log('[CyberLens] Opening popup');
    setView('full');
  };

  if (result.tier === 'safe') {
    return (
      <AnimatePresence mode="wait">
        {view === 'minimized' ? (
          <SafeBadge key="safe-badge" result={result} onClick={restore} />
        ) : (
          <SafeModal key="safe-modal" result={result} onMinimize={minimize} />
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {view === 'minimized' ? (
        <PersistentBadge key="badge" result={result} onClick={restore} />
      ) : result.tier === 'caution' ? (
        <CautionCard key="caution" result={result} onMinimize={minimize} />
      ) : result.tier === 'risky' ? (
        <RiskyModal key="risky" result={result} onMinimize={minimize} />
      ) : (
        <DangerousModal key="dangerous" result={result} onMinimize={minimize} />
      )}
    </AnimatePresence>
  );
}
