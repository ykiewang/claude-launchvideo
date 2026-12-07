// Every word of narration in the KeyBeacon film, in both languages. The picture,
// the UI replicas and the score are shared; only this file differs between the
// English master (KBLaunch) and the Chinese cut (KBLaunchZH). The app UI itself
// stays in English in both — it is the product, not a subtitle.

export type CapCopy = { text: string; sub: string };

export type Copy = {
  cap1: CapCopy; // pain 1 — no layer / no link / no battery
  cap2: CapCopy; // pain 2 — new board, new keymap
  cap3: string; // "Until now."
  cap4: CapCopy; // it reads the keyboard over BLE
  cap5: CapCopy; // live layer / mods / battery
  cap6: CapCopy; // which computer
  cap7: CapCopy; // can't remember your keymap
  cap7b: string; // every key, every layer
  cap8: string; // pin it, lock it
  cap9: CapCopy; // the biggest screen
  nos: [string, string, string];
  noHeader: string;
  wordmarkSub: string;
  tagline: string;
  platforms: string;
};

export const EN: Copy = {
  cap1: { text: 'Your ZMK keyboard has no screen?', sub: "Which layer? Which computer? How's the battery?" },
  cap2: { text: 'New board, new keymap — where is that key?', sub: 'So you tab out just to read your own layout.' },
  cap3: 'Until now.',
  cap4: { text: 'It reads your keyboard over Bluetooth LE.', sub: 'One Kconfig symbol. An open protocol. ZMK first.' },
  cap5: { text: 'Layer, mods, battery — live.', sub: 'Not a guess — the firmware itself is talking.' },
  cap6: { text: 'Typing here — or on the other computer?', sub: '● here   ◐ elsewhere   ○ unknown   ✕ link down' },
  cap7: { text: "Can't remember your keymap?", sub: 'New board or forgotten layer — ⌘⇧K shows it all.' },
  cap7b: 'Every key. Every layer. One glance.',
  cap8: 'Pin it, lock it — it gets out of your way.',
  cap9: { text: 'Your computer screen is the biggest screen you own.', sub: 'Add zmk-keybeacon — a few lines in your ZMK config.' },
  nos: ['No extra hardware.', 'No soldering.', 'No screen to bolt on.'],
  noHeader: "WHAT YOU DON'T NEED",
  wordmarkSub: 'KEYBOARD STATE, ON SCREEN',
  tagline: "See what your keyboard can't show you.",
  platforms: 'ZMK\u00A0\u00A0·\u00A0\u00A0macOS\u00A0\u00A0·\u00A0\u00A0Windows\u00A0\u00A0·\u00A0\u00A0over Bluetooth LE',
};

export const ZH: Copy = {
  cap1: { text: '你的 ZMK 键盘，没有屏幕？', sub: '在哪一层？连着哪台电脑？电量还剩多少？' },
  cap2: { text: '换了键盘、改了键位 —— 那个键在哪？', sub: '只能切出去翻自己的键位图。' },
  cap3: '直到现在。',
  cap4: { text: '它通过蓝牙 LE 读取键盘状态。', sub: '一行 Kconfig。一个开放协议。ZMK 优先。' },
  cap5: { text: '层级、修饰键、电量 —— 实时。', sub: '不是猜的 —— 固件自己在说话。' },
  cap6: { text: '正在这台电脑上打字 —— 还是另一台？', sub: '● 本机   ◐ 另一台   ○ 未知   ✕ 断开' },
  cap7: { text: '记不得你的键位图？', sub: '新键盘、忘掉的层 —— ⌘⇧K 一眼看全。' },
  cap7b: '每个键，每一层，一眼看清。',
  cap8: '钉住、锁定 —— 它自己让开。',
  cap9: { text: '你电脑的屏幕，就是你最大的屏幕。', sub: '加上 zmk-keybeacon —— 在 ZMK 配置里写几行。' },
  nos: ['不需要额外硬件', '不需要焊接', '不需要外挂屏幕'],
  noHeader: '你不需要的',
  wordmarkSub: '键盘状态，就在屏幕上',
  tagline: '看见键盘无法告诉你的。',
  platforms: 'ZMK\u00A0\u00A0·\u00A0\u00A0macOS\u00A0\u00A0·\u00A0\u00A0Windows\u00A0\u00A0·\u00A0\u00A0蓝牙 LE',
};
