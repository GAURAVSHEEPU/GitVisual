'use client';

import React, { useEffect, useRef } from 'react';
import { StickmanAction } from '@/types/git';

interface StickmanActorProps {
  action?: StickmanAction;
  variant?: 'hero' | 'badge';
  className?: string;
}

const DEG = Math.PI / 180;

function segEnd(x: number, y: number, length: number, angleDeg: number) {
  const rad = angleDeg * DEG;
  return {
    x: x + Math.sin(rad) * length,
    y: y + Math.cos(rad) * length,
  };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

interface JointAngles {
  bodyX: number;
  bodyY: number;
  torsoTilt: number;
  headTilt: number;
  lArm: number;
  lFore: number;
  rArm: number;
  rFore: number;
  lLeg: number;
  lShin: number;
  rLeg: number;
  rShin: number;
  trailAngle: number;
}

function computePose(action: StickmanAction, t: number): JointAngles {
  // t is elapsed seconds
  switch (action) {
    case 'branch':
    case 'checkout': {
      // Human sprinting cycle
      const speed = action === 'checkout' ? 8.5 : 7.0;
      const p = t * speed;
      const stride = Math.sin(p);
      const bob = Math.abs(Math.cos(p)) * -7;

      // Front leg swings forward (+), knee bends backward (-)
      const lLeg = stride * 44 + 6;
      const lShin = lLeg > 10 ? -22 - stride * 28 : -55 + stride * 18;
      const rLeg = -stride * 44 + 6;
      const rShin = rLeg > 10 ? -22 + stride * 28 : -55 - stride * 18;

      // Opposite arm swings forward (+), forearm bends up-forward (+)
      const lArm = -stride * 46 + 4;
      const lFore = lArm + 68;
      const rArm = stride * 46 + 4;
      const rFore = rArm + 68;

      return {
        bodyX: 120,
        bodyY: 134 + bob,
        torsoTilt: 16,
        headTilt: 8,
        lArm,
        lFore,
        rArm,
        rFore,
        lLeg,
        lShin,
        rLeg,
        rShin,
        trailAngle: t * 180,
      };
    }

    case 'commit': {
      // Energetic jump & stamp celebration
      const p = (t * 2.4) % (Math.PI * 2);
      const jump = Math.max(0, Math.sin(p));
      const crouch = Math.min(0, Math.sin(p));
      const bodyY = 136 - jump * 30 - crouch * 8;

      return {
        bodyX: 120,
        bodyY,
        torsoTilt: -6 * jump,
        headTilt: -8 * jump,
        lArm: lerp(-45, -142, jump),
        lFore: lerp(-65, -155, jump),
        rArm: lerp(45, 142, jump),
        rFore: lerp(65, 155, jump),
        lLeg: lerp(-22, -36, jump),
        lShin: lerp(-20, -68, jump),
        rLeg: lerp(22, 36, jump),
        rShin: lerp(18, -32, jump),
        trailAngle: t * 210,
      };
    }

    case 'merge': {
      // Pulls two branches together with wide arms sweeping inward
      const p = (Math.sin(t * 3.4) + 1) / 2; // 0..1
      return {
        bodyX: 120,
        bodyY: 136 - p * 6,
        torsoTilt: 4 * p,
        headTilt: 0,
        lArm: lerp(-88, -28, p),
        lFore: lerp(-95, 20, p),
        rArm: lerp(88, 28, p),
        rFore: lerp(95, -20, p),
        lLeg: -24,
        lShin: -22,
        rLeg: 24,
        rShin: 22,
        trailAngle: t * 150,
      };
    }

    case 'reset': {
      // Rewind / moonwalk step backward
      const p = t * 5.5;
      const stride = Math.sin(p);
      const bob = Math.abs(Math.cos(p)) * -5;
      return {
        bodyX: 120,
        bodyY: 135 + bob,
        torsoTilt: -14,
        headTilt: -6,
        lArm: stride * 34 - 12,
        lFore: stride * 34 + 35,
        rArm: -stride * 34 - 12,
        rFore: -stride * 34 + 35,
        lLeg: -stride * 34 - 6,
        lShin: -28 - stride * 18,
        rLeg: stride * 34 - 6,
        rShin: -28 + stride * 18,
        trailAngle: -t * 200,
      };
    }

    case 'revert': {
      // Looking back & stamping forward
      const p = (Math.sin(t * 3.5) + 1) / 2;
      return {
        bodyX: 120,
        bodyY: 135 - p * 8,
        torsoTilt: lerp(-10, 12, p),
        headTilt: lerp(-12, 8, p),
        lArm: lerp(-95, -35, p),
        lFore: lerp(-115, -55, p),
        rArm: lerp(35, 115, p),
        rFore: lerp(55, 130, p),
        lLeg: -22,
        lShin: -24,
        rLeg: lerp(18, 32, p),
        rShin: lerp(16, 22, p),
        trailAngle: -t * 140,
      };
    }

    case 'stage': {
      // Picking up / placing a file
      const p = (Math.sin(t * 4) + 1) / 2;
      return {
        bodyX: 120,
        bodyY: 136 - p * 4,
        torsoTilt: lerp(6, 16, p),
        headTilt: 10,
        lArm: -35,
        lFore: -55,
        rArm: lerp(40, 82, p),
        rFore: lerp(85, 115, p),
        lLeg: -20,
        lShin: -20,
        rLeg: 22,
        rShin: 18,
        trailAngle: t * 110,
      };
    }

    case 'error': {
      // Head shake / hands up
      const shake = Math.sin(t * 14) * 10;
      return {
        bodyX: 120 + shake * 0.3,
        bodyY: 136,
        torsoTilt: shake * 0.4,
        headTilt: shake,
        lArm: -115,
        lFore: -150,
        rArm: 115,
        rFore: 150,
        lLeg: -20,
        lShin: -20,
        rLeg: 20,
        rShin: 20,
        trailAngle: t * 60,
      };
    }

    case 'idle':
    default: {
      // Friendly wave pose matching the user's stickman character
      const breathe = Math.sin(t * 2.6) * 2.5;
      const wave = Math.sin(t * 4.5) * 14;
      return {
        bodyX: 120,
        bodyY: 136 + breathe,
        torsoTilt: 2,
        headTilt: Math.sin(t * 2.2) * 3,
        lArm: -38 + Math.sin(t * 2.6) * 4,
        lFore: -46,
        rArm: 68,
        rFore: 128 + wave,
        lLeg: -22,
        lShin: -20,
        rLeg: 20,
        rShin: 18,
        trailAngle: t * 48,
      };
    }
  }
}

export function StickmanActor({
  action = 'idle',
  variant = 'badge',
  className = '',
}: StickmanActorProps) {
  const isHero = variant === 'hero';
  const strokeW = isHero ? 7.5 : 6.5;

  const torsoRef = useRef<SVGLineElement>(null);
  const headGroupRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  const lArmRef = useRef<SVGLineElement>(null);
  const lForeRef = useRef<SVGLineElement>(null);
  const lHandRef = useRef<SVGCircleElement>(null);

  const rArmRef = useRef<SVGLineElement>(null);
  const rForeRef = useRef<SVGLineElement>(null);
  const rHandRef = useRef<SVGCircleElement>(null);

  const lLegRef = useRef<SVGLineElement>(null);
  const lShinRef = useRef<SVGLineElement>(null);
  const lFootRef = useRef<SVGLineElement>(null);

  const rLegRef = useRef<SVGLineElement>(null);
  const rShinRef = useRef<SVGLineElement>(null);
  const rFootRef = useRef<SVGLineElement>(null);

  const actionRef = useRef<StickmanAction>(action);
  useEffect(() => {
    actionRef.current = action;
  }, [action]);

  useEffect(() => {
    let rafId: number;
    const start = performance.now();

    const setLine = (
      el: SVGLineElement | null,
      x1: number,
      y1: number,
      x2: number,
      y2: number
    ) => {
      if (!el) return;
      el.setAttribute('x1', x1.toFixed(1));
      el.setAttribute('y1', y1.toFixed(1));
      el.setAttribute('x2', x2.toFixed(1));
      el.setAttribute('y2', y2.toFixed(1));
    };

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const p = computePose(actionRef.current, t);

      const hipX = p.bodyX;
      const hipY = p.bodyY;

      // Neck is 46px above hip, tilted by torsoTilt (0 = straight up -> 180 deg from down)
      const neck = segEnd(hipX, hipY, 46, 180 + p.torsoTilt);
      const shoulder = segEnd(hipX, hipY, 40, 180 + p.torsoTilt);

      setLine(torsoRef.current, hipX, hipY, neck.x, neck.y);

      if (headGroupRef.current) {
        const headCenter = segEnd(neck.x, neck.y, 21, 180 + p.torsoTilt + p.headTilt);
        headGroupRef.current.setAttribute(
          'transform',
          `translate(${headCenter.x.toFixed(1)}, ${headCenter.y.toFixed(1)}) rotate(${(
            p.torsoTilt + p.headTilt
          ).toFixed(1)})`
        );
      }

      // Left Arm & Forearm & Hand
      const lElbow = segEnd(shoulder.x, shoulder.y, 24, p.lArm);
      const lHand = segEnd(lElbow.x, lElbow.y, 22, p.lFore);
      setLine(lArmRef.current, shoulder.x, shoulder.y, lElbow.x, lElbow.y);
      setLine(lForeRef.current, lElbow.x, lElbow.y, lHand.x, lHand.y);
      if (lHandRef.current) {
        lHandRef.current.setAttribute('cx', lHand.x.toFixed(1));
        lHandRef.current.setAttribute('cy', lHand.y.toFixed(1));
      }

      // Right Arm & Forearm & Hand
      const rElbow = segEnd(shoulder.x, shoulder.y, 24, p.rArm);
      const rHand = segEnd(rElbow.x, rElbow.y, 22, p.rFore);
      setLine(rArmRef.current, shoulder.x, shoulder.y, rElbow.x, rElbow.y);
      setLine(rForeRef.current, rElbow.x, rElbow.y, rHand.x, rHand.y);
      if (rHandRef.current) {
        rHandRef.current.setAttribute('cx', rHand.x.toFixed(1));
        rHandRef.current.setAttribute('cy', rHand.y.toFixed(1));
      }

      // Left Leg & Shin & Foot
      const lKnee = segEnd(hipX, hipY, 29, p.lLeg);
      const lAnkle = segEnd(lKnee.x, lKnee.y, 29, p.lShin);
      const lFootDir = actionRef.current === 'branch' || actionRef.current === 'checkout' ? 1 : -1;
      setLine(lLegRef.current, hipX, hipY, lKnee.x, lKnee.y);
      setLine(lShinRef.current, lKnee.x, lKnee.y, lAnkle.x, lAnkle.y);
      setLine(lFootRef.current, lAnkle.x, lAnkle.y, lAnkle.x + 13 * lFootDir, lAnkle.y);

      // Right Leg & Shin & Foot
      const rKnee = segEnd(hipX, hipY, 29, p.rLeg);
      const rAnkle = segEnd(rKnee.x, rKnee.y, 29, p.rShin);
      setLine(rLegRef.current, hipX, hipY, rKnee.x, rKnee.y);
      setLine(rShinRef.current, rKnee.x, rKnee.y, rAnkle.x, rAnkle.y);
      setLine(rFootRef.current, rAnkle.x, rAnkle.y, rAnkle.x + 13, rAnkle.y);

      // Orbital burnt-orange trail
      if (trailRef.current) {
        trailRef.current.setAttribute(
          'transform',
          `translate(120, 128) rotate(${p.trailAngle.toFixed(1)})`
        );
      }

      // Ground shadow reacts to height
      if (shadowRef.current) {
        const heightFactor = Math.max(0.55, 1 - (136 - hipY) / 70);
        shadowRef.current.setAttribute(
          'rx',
          ((isHero ? 38 : 28) * heightFactor).toFixed(1)
        );
        shadowRef.current.setAttribute(
          'fill-opacity',
          (0.18 * heightFactor).toFixed(2)
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isHero]);

  return (
    <div className={`relative select-none ${className}`}>
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full overflow-visible"
        aria-label={`Animated stickman performing ${action}`}
      >
        <defs>
          <linearGradient id="emberTrail" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF5200" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FF8A2B" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FF5200" stopOpacity="0.05" />
          </linearGradient>
          <radialGradient id="emberGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF5200" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#FF5200" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#FF5200" stopOpacity="0" />
          </radialGradient>
        </defs>

        {isHero && <circle cx="120" cy="120" r="96" fill="url(#emberGlow)" />}

        {/* Orbital Orange Motion Ribbon */}
        <g ref={trailRef} transform="translate(120, 128)">
          <path
            d="M -92 18 C -62 -44, 66 -52, 92 2 C 70 46, -54 54, -92 18 Z"
            fill="none"
            stroke="url(#emberTrail)"
            strokeWidth={isHero ? 5.5 : 3.5}
            strokeLinecap="round"
          />
        </g>

        {/* Ground 3D shadow */}
        <ellipse
          ref={shadowRef}
          cx="120"
          cy="198"
          rx={isHero ? 38 : 28}
          ry={isHero ? 7 : 5}
          fill="#0E0E0E"
          fillOpacity="0.16"
        />

        {/* Back Limbs (subtle charcoal for 3D depth separation) */}
        <line
          ref={lLegRef}
          stroke="#2E2E2E"
          strokeWidth={strokeW}
          strokeLinecap="round"
        />
        <line
          ref={lShinRef}
          stroke="#2E2E2E"
          strokeWidth={strokeW}
          strokeLinecap="round"
        />
        <line
          ref={lFootRef}
          stroke="#2E2E2E"
          strokeWidth={strokeW}
          strokeLinecap="round"
        />
        <line
          ref={lArmRef}
          stroke="#2E2E2E"
          strokeWidth={strokeW - 0.5}
          strokeLinecap="round"
        />
        <line
          ref={lForeRef}
          stroke="#2E2E2E"
          strokeWidth={strokeW - 0.5}
          strokeLinecap="round"
        />
        <circle ref={lHandRef} r={isHero ? 6 : 5} fill="#2E2E2E" />

        {/* Torso */}
        <line
          ref={torsoRef}
          stroke="#111111"
          strokeWidth={strokeW}
          strokeLinecap="round"
        />

        {/* Front Limbs */}
        <line
          ref={rLegRef}
          stroke="#111111"
          strokeWidth={strokeW}
          strokeLinecap="round"
        />
        <line
          ref={rShinRef}
          stroke="#111111"
          strokeWidth={strokeW}
          strokeLinecap="round"
        />
        <line
          ref={rFootRef}
          stroke="#111111"
          strokeWidth={strokeW}
          strokeLinecap="round"
        />
        <line
          ref={rArmRef}
          stroke="#111111"
          strokeWidth={strokeW - 0.5}
          strokeLinecap="round"
        />
        <line
          ref={rForeRef}
          stroke="#111111"
          strokeWidth={strokeW - 0.5}
          strokeLinecap="round"
        />
        <circle ref={rHandRef} r={isHero ? 6 : 5} fill="#111111" />

        {/* Head — White shaded circle, thick black outline, dot eyes, smile */}
        <g ref={headGroupRef} transform="translate(120, 68)">
          <circle
            cx="0"
            cy="0"
            r={isHero ? 23 : 20}
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth={isHero ? 6.5 : 5.5}
          />
          <path
            d={
              isHero
                ? 'M 14 -15 A 20 20 0 0 1 -14 15 A 18 18 0 0 0 14 -15 Z'
                : 'M 12 -13 A 17 17 0 0 1 -12 13 A 15 15 0 0 0 12 -13 Z'
            }
            fill="#E4E1DC"
          />
          <circle cx="-8" cy="-2" r={isHero ? 2.8 : 2.5} fill="#111111" />
          <circle cx="8" cy="-2" r={isHero ? 2.8 : 2.5} fill="#111111" />
          <path
            d="M -6 6 Q 0 10 6 6"
            fill="none"
            stroke="#111111"
            strokeWidth={isHero ? 2.6 : 2.3}
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
