import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Hud } from './ui/Hud';

// Marketing still: the keymap HUD on a dark plate, for the project site.
// Render with: npx remotion still src/index.ts KbHudShot out/hud-shot.png
export const HudShot: React.FC = () => (
  <AbsoluteFill
    style={{
      justifyContent: 'center',
      alignItems: 'center',
      background: 'radial-gradient(120% 90% at 50% 0%, #141A23 0%, #0B0E14 55%, #05070A 100%)',
    }}
  >
    <Hud f={0} s={2} shownLayer="BASE" liveLayer="BASE" pinned={false} />
  </AbsoluteFill>
);
