import { Composition, Folder } from 'remotion';
import { FontGate } from './lib/FontGate';
import { Launch } from './Launch';
import { LaunchSub, subMetadata } from './LaunchSub';
import { Act1Fit } from './acts/Act1Fit';
import { Act2Mark } from './acts/Act2Mark';
import { Act3Prompt } from './acts/Act3Prompt';
import { Act4Plan } from './acts/Act4Plan';
import { Act5Features } from './acts/Act5Features';
import { Act6End } from './acts/Act6End';
import { LogoLab } from './LogoLab';
import { AppLab } from './AppLab';
import { ACT, FPS, H, TOTAL, W } from './timeline';
import { Teaser, TEASER_TOTAL } from './mt/Teaser';
import { ActIntro, INTRO_FRAMES } from './mt/ActIntro';
import { KeyBeacon, KB_TOTAL } from './kb/KeyBeacon';
import { HudShot } from './kb/HudShot';
import { CompactShot, HERE, ELSEWHERE, DOWN, MenuShot, PanelShot } from './kb/SiteStills';
import { FPS as KB_FPS, H as KB_H, W as KB_W } from './kb/timeline';

const wrap = (C: React.FC) => () => (
  <FontGate>
    <C />
  </FontGate>
);

export const RemotionRoot: React.FC = () => (
  <>
    {/* The film. */}
    <Composition id="Launch" component={Launch} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    {/* The film as sub-frames for the motion-blurred master (scripts/render.sh --blur averages them). */}
    <Composition
      id="LaunchSub"
      component={LaunchSub}
      durationInFrames={TOTAL}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{ groups: [] as number[] }}
      calculateMetadata={subMetadata}
    />

    {/* Each act on its own, for iterating without scrubbing the whole film. */}
    <Folder name="Acts">
      <Composition id="Act1" component={wrap(Act1Fit)} durationInFrames={ACT.fit.dur} fps={FPS} width={W} height={H} />
      <Composition id="Act2" component={wrap(Act2Mark)} durationInFrames={ACT.mark.dur} fps={FPS} width={W} height={H} />
      <Composition id="Act3" component={wrap(Act3Prompt)} durationInFrames={ACT.prompt.dur} fps={FPS} width={W} height={H} />
      <Composition id="Act4" component={wrap(Act4Plan)} durationInFrames={ACT.plan.dur} fps={FPS} width={W} height={H} />
      <Composition id="Act5" component={wrap(Act5Features)} durationInFrames={ACT.feat.dur} fps={FPS} width={W} height={H} />
      <Composition id="Act6" component={wrap(Act6End)} durationInFrames={ACT.end.dur} fps={FPS} width={W} height={H} />
    </Folder>

    {/* Brand and product studies: the logo exploration and the app's two week states. */}
    <Folder name="Brand">
      <Composition id="LogoLab" component={LogoLab} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="AppBefore" component={AppLab} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{ state: 'before' as const }} />
      <Composition id="AppAfter" component={AppLab} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{ state: 'after' as const }} />
    </Folder>

    {/* Workfor promo, landscape for the App Store and vertical for 小红书. */}
    <Folder name="Workfor">
      <Composition id="MTTeaser" component={wrap(Teaser)} durationInFrames={TEASER_TOTAL} fps={FPS} width={W} height={H} />
      <Composition id="MTTeaserVertical" component={wrap(Teaser)} durationInFrames={TEASER_TOTAL} fps={FPS} width={1080} height={1920} />
      <Composition id="MTIntroPreview" component={wrap(ActIntro)} durationInFrames={INTRO_FRAMES} fps={FPS} width={1080} height={1920} />
    </Folder>

    {/* KeyBeacon launch film, 16:9. */}
    <Folder name="KeyBeacon">
      <Composition id="KBLaunch" component={KeyBeacon} durationInFrames={KB_TOTAL} fps={KB_FPS} width={KB_W} height={KB_H} />

      {/* Site artwork: every picture on the project page, rendered not screenshotted. */}
      <Folder name="Stills">
        <Composition id="KbHudShot" component={HudShot} durationInFrames={1} fps={1} width={1720} height={810} />
        <Composition id="KbPanelHere" component={PanelShot} durationInFrames={1} fps={1} width={1200} height={832} defaultProps={{ state: HERE }} />
        <Composition id="KbPanelElsewhere" component={PanelShot} durationInFrames={1} fps={1} width={1200} height={832} defaultProps={{ state: ELSEWHERE }} />
        <Composition id="KbPanelDown" component={PanelShot} durationInFrames={1} fps={1} width={1200} height={832} defaultProps={{ state: DOWN }} />
        <Composition id="KbCompactHere" component={CompactShot} durationInFrames={1} fps={1} width={1208} height={168} defaultProps={{ state: HERE }} />
        <Composition id="KbCompactElsewhere" component={CompactShot} durationInFrames={1} fps={1} width={1208} height={168} defaultProps={{ state: ELSEWHERE }} />
        <Composition id="KbCompactDown" component={CompactShot} durationInFrames={1} fps={1} width={1208} height={168} defaultProps={{ state: DOWN }} />
        <Composition id="KbMenu" component={MenuShot} durationInFrames={1} fps={1} width={884} height={968} />
      </Folder>
      <Composition
        id="KBLaunchZH"
        component={KeyBeacon}
        durationInFrames={KB_TOTAL}
        fps={KB_FPS}
        width={KB_W}
        height={KB_H}
        defaultProps={{ lang: 'zh' as const }}
      />
    </Folder>
  </>
);
