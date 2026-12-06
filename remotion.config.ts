import { existsSync } from 'node:fs';
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);

// The render box ships its own headless shell; a dev laptop does not. Only pin the
// executable when it is actually there, otherwise let Remotion manage its browser.
const pinned = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
if (existsSync(pinned)) Config.setBrowserExecutable(pinned);

Config.setChromiumOpenGlRenderer('angle');
Config.setDelayRenderTimeoutInMilliseconds(120000);
Config.setConcurrency(4);
Config.setOverwriteOutput(true);
