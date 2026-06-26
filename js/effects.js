import { gsap } from 'gsap';

// ─── ОБЩИЕ ЭФФЕКТЫ ──────────────────────────────────

// Бесконечный глоу-пульс жёлтой кнопки (about / quiz / engraving CTA)
export function pulseGlow(sel) {
  gsap.set(sel, { boxShadow: '0 0 0px 0px rgba(255,247,0,0)' });
  gsap.to(sel, {
    scale: 1.15,
    boxShadow: '0 0 22px 5px rgba(255,247,0,0.75)',
    duration: 2.0,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });
}
