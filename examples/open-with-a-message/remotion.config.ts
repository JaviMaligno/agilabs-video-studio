// Remotion CLI settings for this template.
import { Config } from '@remotion/cli/config';

// Loading the bundle plus the Inter font can take more than the 30 s default on a slower laptop.
Config.setDelayRenderTimeoutInMilliseconds(120000);

// On this machine (17/12/2026) the default chrome-headless-shell never fires requestAnimationFrame
// and every bundle hangs on "Waiting for root component to load"; the new headless Chrome works.
Config.setChromeMode('chrome-for-testing');
