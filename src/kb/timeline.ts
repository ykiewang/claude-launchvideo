export const FPS = 60;
export const W = 1920;
export const H = 1080;

export const b = (bar: number, beat = 0, sub = 0) =>
  Math.round(((bar - 1) * 4 + beat) * 30 + sub * 7.5);

export const ACT = {
  pain:   { from: 0,      dur: b(4) },
  reveal: { from: b(4),   dur: b(6)  - b(4) },
  layer:  { from: b(6),   dur: b(8)  - b(6) },
  mods:   { from: b(8),   dur: b(10) - b(8) },
  setup:  { from: b(10),  dur: b(12) - b(10) },
  end:    { from: b(12),  dur: b(15) + 60 - b(12) },
};

export const TOTAL = b(15) + 60;

export const CUE = {
  keyPress1:    b(1, 2),
  keyPress2:    b(2, 1),
  layerKey:     b(2, 3),
  confusion:    b(3),
  drop1:        b(4),
  panelIn:      b(4, 1),
  panelSettle:  b(4, 3),
  layerSwitch1: b(6, 1),
  layerSwitch2: b(7),
  layerSwitch3: b(7, 3),
  modPress1:    b(8, 2),
  modPress2:    b(9),
  batteryIn:    b(9, 2),
  codeIn:       b(10, 1),
  lineTwo:      b(11),
  drop2:        b(12),
  sloganIn:     b(12, 2),
  urlIn:        b(14),
  final:        b(15),
};
