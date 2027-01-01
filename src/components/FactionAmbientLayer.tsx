import React from 'react';
import type { ThemeAccentId } from '../types/lootwatch';

interface FactionAmbientLayerProps {
  faction: ThemeAccentId | string;
  isPaused?: boolean;
  disabled?: boolean;
}

/**
 * Pure-CSS, zero-image ambient background effects tailored to each Division 2 faction.
 * Automatically pauses/unmounts when hidden, in Light Mode, or when Max FPS mode is active.
 */
export const FactionAmbientLayer: React.FC<FactionAmbientLayerProps> = ({
  faction,
  isPaused = false,
  disabled = false,
}) => {
  if (
    disabled ||
    isPaused ||
    faction === 'custom' ||
    faction === 'festive' ||
    faction === 'classic'
  ) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0 faction-ambient-root"
    >
      {faction === 'cleaners' && (
        <>
          <div className="faction-cleaners-flame" />
          <div className="faction-cleaners-embers">
            <span style={{ left: '12%', animationDelay: '0s', animationDuration: '5.5s' }} />
            <span style={{ left: '28%', animationDelay: '1.2s', animationDuration: '4.6s' }} />
            <span style={{ left: '46%', animationDelay: '0.6s', animationDuration: '6.2s' }} />
            <span style={{ left: '63%', animationDelay: '2.1s', animationDuration: '4.9s' }} />
            <span style={{ left: '79%', animationDelay: '0.9s', animationDuration: '5.8s' }} />
            <span style={{ left: '91%', animationDelay: '1.8s', animationDuration: '5.1s' }} />
          </div>
        </>
      )}

      {faction === 'outcasts' && (
        <>
          <div className="faction-outcasts-glow" />
          <div className="faction-outcasts-spores">
            <span style={{ left: '18%', top: '72%', animationDelay: '0s' }} />
            <span style={{ left: '42%', top: '86%', animationDelay: '1.6s' }} />
            <span style={{ left: '68%', top: '78%', animationDelay: '0.8s' }} />
            <span style={{ left: '84%', top: '65%', animationDelay: '2.4s' }} />
            <span style={{ left: '29%', top: '52%', animationDelay: '3.1s' }} />
          </div>
        </>
      )}

      {faction === 'rogue-crimson' && (
        <>
          <div className="faction-rogue-pulse" />
          <div className="faction-rogue-scanline" />
        </>
      )}

      {faction === 'shd-orange' && (
        <>
          <div className="faction-shd-halo" />
          <div className="faction-shd-ring" />
        </>
      )}

      {faction === 'hunter-cyan' && (
        <>
          <div className="faction-hunter-mist" />
          <div className="faction-hunter-vignette" />
        </>
      )}

      {faction === 'black-tusk' && <div className="faction-blacktusk-sweep" />}

      {faction === 'hyenas' && (
        <>
          <div className="faction-hyenas-pink" />
          <div className="faction-hyenas-violet" />
        </>
      )}

      {faction === 'true-sons' && (
        <>
          <div className="faction-truesons-haze" />
          <div className="faction-truesons-sweep" />
        </>
      )}
    </div>
  );
};
