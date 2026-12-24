// Remotion CLI settings for this template.
import { Config } from '@remotion/cli/config';

// Loading the bundle plus the Inter font can take more than the 30 s default on a slower laptop.
Config.setDelayRenderTimeoutInMilliseconds(120000);

// When the bundled headless shell fails on a machine ("Waiting for root component to load" times
// out while a normal Chromium loads the same bundle), point at another one for this run:
// REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
