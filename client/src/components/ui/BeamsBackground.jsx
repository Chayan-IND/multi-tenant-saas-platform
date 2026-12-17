import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import { hexToHue } from '../../styles/theme';

const Wrapper = styled.div`
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow-x: hidden;
  background: linear-gradient(
    135deg,
    #f5f7ff 0%,
    #ffffff 48%,
    var(--primary-soft) 100%
  );
`;

const StyledCanvas = styled.canvas`
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  filter: blur(6px);
  transform: translateZ(0);
`;

const AmbientVeil = styled(motion.div)`
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background: radial-gradient(
    circle at 18% 18%,
    rgba(var(--primary-rgb), 0.1) 0%,
    transparent 52%
  ),
  radial-gradient(
    circle at 82% 80%,
    rgba(var(--accent-rgb), 0.1) 0%,
    transparent 52%
  );
`;

const ContentLayer = styled.div`
  position: relative;
  z-index: 2;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

function createBeam(width, height, baseHue, secondaryHue, index, total) {
  const isAccentRibbon = index % 3 === 0;
  const hueSeed = index % 2 === 0 ? baseHue : secondaryHue;
  const spread = ((index / total) - 0.5) * 42;

  return {
    x: (width * 1.35) * (index / total) - width * 0.2 + (Math.random() - 0.5) * 80,
    y: Math.random() * (height + 700) - 250,
    width: isAccentRibbon ? 10 + Math.random() * 14 : 36 + Math.random() * 54,
    length: isAccentRibbon ? 300 + Math.random() * 240 : 420 + Math.random() * 340,
    // +34 deg tilts beam from bottom-left to top-right
    angle: 34,
    speed: isAccentRibbon ? 3.2 + Math.random() * 1.5 : 2.1 + Math.random() * 1.2,
    opacity: isAccentRibbon ? 0.44 + Math.random() * 0.16 : 0.26 + Math.random() * 0.14,
    hue: (hueSeed + spread + 360) % 360,
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: 0.03 + Math.random() * 0.025,
    isAccentRibbon,
  };
}

/**
 * Bright-themed animated sliding diagonal beams canvas synchronized with
 * the active tenant's primary & accent colors.
 */
export function BeamsBackground({
  primaryColor = '#4F46E5',
  accentColor = '#06B6D4',
  intensity = 'strong',
  children,
}) {
  const canvasRef = useRef(null);
  const beamsRef = useRef([]);
  const animationFrameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const primaryHue = hexToHue(primaryColor);
    const accentHue = hexToHue(accentColor);

    const opacityScale =
      intensity === 'subtle' ? 0.7 : intensity === 'medium' ? 0.85 : 1;

    let logicalWidth = window.innerWidth;
    let logicalHeight = window.innerHeight;
    const TOTAL_BEAMS = 26;

    const updateCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      logicalWidth = window.innerWidth;
      logicalHeight = window.innerHeight;

      canvas.width = logicalWidth * dpr;
      canvas.height = logicalHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      beamsRef.current = Array.from({ length: TOTAL_BEAMS }, (_, i) =>
        createBeam(logicalWidth, logicalHeight, primaryHue, accentHue, i, TOTAL_BEAMS)
      );
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    function resetBeam(beam, index) {
      const laneWidth = (logicalWidth * 1.4) / TOTAL_BEAMS;
      const hueSeed = index % 2 === 0 ? primaryHue : accentHue;
      const spread = ((index / TOTAL_BEAMS) - 0.5) * 42;

      beam.y = logicalHeight + 120 + Math.random() * 180;
      beam.x = -logicalWidth * 0.25 + index * laneWidth + (Math.random() - 0.5) * 60;
      beam.hue = (hueSeed + spread + 360) % 360;
      return beam;
    }

    function drawBeam(beam) {
      ctx.save();
      ctx.translate(beam.x, beam.y);
      ctx.rotate((beam.angle * Math.PI) / 180);

      const pulsingOpacity =
        beam.opacity *
        (0.84 + Math.sin(beam.pulse) * 0.16) *
        opacityScale;

      const lightness = beam.isAccentRibbon ? 54 : 58;
      const gradient = ctx.createLinearGradient(0, 0, 0, beam.length);

      gradient.addColorStop(0, `hsla(${beam.hue}, 92%, ${lightness}%, 0)`);
      gradient.addColorStop(0.18, `hsla(${beam.hue}, 92%, ${lightness}%, ${pulsingOpacity * 0.45})`);
      gradient.addColorStop(0.5, `hsla(${beam.hue}, 92%, ${lightness}%, ${pulsingOpacity})`);
      gradient.addColorStop(0.82, `hsla(${beam.hue}, 92%, ${lightness}%, ${pulsingOpacity * 0.45})`);
      gradient.addColorStop(1, `hsla(${beam.hue}, 92%, ${lightness}%, 0)`);

      ctx.fillStyle = gradient;
      ctx.fillRect(-beam.width / 2, 0, beam.width, beam.length);

      // Crisp bright inner core so the sliding diagonal beam reads unmistakably
      if (!beam.isAccentRibbon) {
        const coreGradient = ctx.createLinearGradient(0, 0, 0, beam.length);
        coreGradient.addColorStop(0, `hsla(${beam.hue}, 96%, 68%, 0)`);
        coreGradient.addColorStop(0.5, `hsla(${beam.hue}, 96%, 68%, ${pulsingOpacity * 0.9})`);
        coreGradient.addColorStop(1, `hsla(${beam.hue}, 96%, 68%, 0)`);
        ctx.fillStyle = coreGradient;
        const coreWidth = Math.max(4, beam.width * 0.22);
        ctx.fillRect(-coreWidth / 2, 0, coreWidth, beam.length);
      }

      ctx.restore();
    }

    function animate() {
      ctx.clearRect(0, 0, logicalWidth, logicalHeight);

      for (let i = 0; i < beamsRef.current.length; i += 1) {
        const beam = beamsRef.current[i];
        const rad = (beam.angle * Math.PI) / 180;
        // Slide strictly up-right along the +34deg beam axis
        beam.x += Math.sin(rad) * beam.speed;
        beam.y -= Math.cos(rad) * beam.speed;
        beam.pulse += beam.pulseSpeed;

        const tailY = beam.y + beam.length * Math.cos(rad);
        const tailX = beam.x - beam.length * Math.sin(rad);
        if (tailY < -100 || tailX > logicalWidth + 140) {
          resetBeam(beam, i);
        }

        drawBeam(beam);
      }

      animationFrameRef.current = window.requestAnimationFrame(animate);
    }

    animate();

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      if (animationFrameRef.current) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [primaryColor, accentColor, intensity]);

  return (
    <Wrapper>
      <StyledCanvas ref={canvasRef} aria-hidden="true" />
      <AmbientVeil
        aria-hidden="true"
        animate={{ opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 7, ease: 'easeInOut', repeat: Infinity }}
      />
      <ContentLayer>{children}</ContentLayer>
    </Wrapper>
  );
}

export default BeamsBackground;
