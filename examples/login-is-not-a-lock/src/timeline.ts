// A login is not a lock — concept reel (EN). Narration = script.md v5, lines verbatim.
// One house for the whole video (House); the open link (Link) and the chat (Chat) are the two cutaways.
import type { Cuts } from './types.ts';
import { anim, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    anim('front', 'House', { mode: 'front', marks: { login: [0, 'login'], open: [0, 'open'], anyone: [0, 'anyone'] } }, [
      say(0.1, 'An AI can build you an app with a login, and still leave your data open to anyone.', ''),
    ]),
    anim('behind', 'House', { mode: 'behind', marks: { password: [0, 'password'], Behind: [0, 'Behind'], door: [0, 'door'] } }, [
      say(0.3, 'The password guards the screen you see. Behind it, your data has a door of its own.', ''),
    ]),
    anim('nolock', 'House', { mode: 'nolock', marks: { no: [0, 'no'], nothing: [0, 'nothing'] } }, [
      say(0.3, 'That second door may have no lock at all, and nothing on the screen will tell you.', ''),
    ]),
    anim('mine', 'House', { mode: 'mine' }, [say(0.3, "I've left a door like that open myself.", '')]),
    anim('link', 'Link', { marks: { link: [0, 'link'], could: [0, 'could'], names: [0, 'names'], No: [1, 'No'] } }, [
      say(0.3, 'Anyone with the right web link could have seen a list of transactions, with the names taken out.', ''),
      say(0, 'No password.', ''),
    ]),
    anim('tried', 'House', { mode: 'tried', marks: { only: [1, 'only'], found: [1, 'found'], testing: [1, 'testing'] } }, [
      say(0.3, 'Nobody got in.', ''),
      say(0, 'But I only found it because I was testing the app.', ''),
    ]),
    anim('answers', 'Chat', { mode: 'answers', marks: { answers: [0, 'answers'], forgot: [1, 'forgot'] } }, [
      say(0.3, 'An AI answers what you ask.', ''),
      say(0, "It won't always tell you what you forgot to ask.", ''),
    ]),
    anim('type', 'Chat', { mode: 'type', marks: { can: [0, 'can'] } }, [say(0.3, 'So type this: can someone get my data without logging in?', '')]),
    anim('try', 'House', { mode: 'try', marks: { Skip: [1, 'Skip'], data: [1, 'data'], show: [1, 'show'] } }, [
      say(0.3, 'Then make it try.', ''),
      say(0, 'Skip the login page, go straight for the data, and show me what comes back.', ''),
    ]),
    anim('result', 'House', { mode: 'result', marks: { shows: [0, 'shows'], lock: [1, 'lock'], again: [1, 'again'] } }, [
      say(0.3, 'If your data shows up, the door is open.', ''),
      say(3.6, 'Tell it to lock it, and try again.', ''),
    ]),
    anim('rest', 'House', { mode: 'rest', marks: { front: [0, 'front'], Check: [1, 'Check'] } }, [
      say(0.3, 'The login is only the front door.', ''),
      say(0, 'Check the rest of the house.', ''),
    ]),
    outro('outro', [say(0.3, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })], 4.3),
  ],
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
