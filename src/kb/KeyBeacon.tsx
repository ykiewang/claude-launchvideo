import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { FontGate } from '../lib/FontGate';
import { ACT } from './timeline';
import { Act1Pain } from './acts/Act1Pain';
import { Act2Reveal } from './acts/Act2Reveal';
import { Act3Layer } from './acts/Act3Layer';
import { Act4Mods } from './acts/Act4Mods';
import { Act5Setup } from './acts/Act5Setup';
import { Act6End } from './acts/Act6End';

export const KeyBeacon: React.FC = () => (
  <FontGate>
    <AbsoluteFill>
      <Sequence from={ACT.pain.from} durationInFrames={ACT.pain.dur}>
        <Act1Pain />
      </Sequence>
      <Sequence from={ACT.reveal.from} durationInFrames={ACT.reveal.dur}>
        <Act2Reveal />
      </Sequence>
      <Sequence from={ACT.layer.from} durationInFrames={ACT.layer.dur}>
        <Act3Layer />
      </Sequence>
      <Sequence from={ACT.mods.from} durationInFrames={ACT.mods.dur}>
        <Act4Mods />
      </Sequence>
      <Sequence from={ACT.setup.from} durationInFrames={ACT.setup.dur}>
        <Act5Setup />
      </Sequence>
      <Sequence from={ACT.end.from} durationInFrames={ACT.end.dur}>
        <Act6End />
      </Sequence>
    </AbsoluteFill>
  </FontGate>
);
