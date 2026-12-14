// Reel: "Nobody built this page" — Flipbook's demo (every screen is a generated picture).
// Footage: flipbook.page demo loop (public/post/flipbook-demo.mp4, 1716x1080, 14.4 s), credited on screen.
// Source coordinates below are pixels of that video. See script.md for the source of every line.
import type { Cuts } from './types.ts';
import { L, anim, outro, say, videos } from './narrate.ts';

const SRC = { src: 'post/flipbook-demo.mp4', srcW: 1716, srcH: 1080 };
const CHIP = L('Flipbook demo', 'Demo de Flipbook');

// Version with AG-UI (Javier, 13/12): after "would you pay with it?", what works today: the
// author's own AG-UI demo (public/post/agui-demo.mp4: the screen recording from the AG-UI
// article, top caption cropped, name blurred, 2x; disclaimer strip cropped; 1080x980, 24.4 s). false = the
// Flipbook-only cut (out/flipbook-only-en-vertical.mp4).
const WITH_AGUI = true;
const AGUI = { src: 'post/agui-demo.mp4', srcW: 1080, srcH: 980 };

const build = (): Cuts => ({
  main: [
    // Frame 0: the Notre-Dame page, whole cathedral; the click dives into the nave and the towers.
    anim(
      'hook',
      'Footage',
      {
        ...SRC,
        chip: CHIP,
        keys: [
          { at: 0, v: 4.6, cx: 1090, cy: 580, z: 1.05 },
          { at: 1.4, v: 6.3, cx: 1000, cy: 600, z: 1.05 },
          { at: 3.0, v: 8.7, cx: 800, cy: 600, z: 1.05 },
          { at: 4.4, v: 9.8, cx: 720, cy: 600, z: 1.1 },
          { at: 6.4, v: 9.9, cx: 700, cy: 640, z: 1.2 },
        ],
      },
      [say(0.1, 'Nobody built this page. An AI drew it, cathedral and all, the moment you clicked.', 'Nadie ha construido esta página. La ha dibujado una IA, catedral incluida, en el momento del clic.')],
      { min: 6.4 },
    ),
    anim(
      'flipbook',
      'Footage',
      {
        ...SRC,
        chip: CHIP,
        keys: [
          { at: 0, v: 0.2, cx: 1230, cy: 560, z: 1 },
          { at: [0, 3.0], v: 2.0, cx: 1250, cy: 500, z: 1.05 },
          { at: [0, 5.5], v: 3.4, cx: 1150, cy: 560, z: 1.05 },
        ],
      },
      [say(0.2, "It's Flipbook, an experiment by ex-OpenAI researchers. Click any spot, the towers, the map, and it draws what's there.", 'Es Flipbook, un experimento de antiguos investigadores de OpenAI. Haces clic en cualquier punto, las torres, el mapa, y dibuja lo que hay ahí.')],
    ),
    anim(
      'form',
      'Footage',
      {
        ...SRC,
        chip: CHIP,
        keys: [
          { at: 0, v: 10.4, cx: 1400, cy: 640, z: 1.05 },
          { at: [1, 0], v: 11.0, cx: 1560, cy: 720, z: 1.2 },
          { at: [1, 3.5], v: 11.6, cx: 1560, cy: 800, z: 1.25 },
        ],
        rings: [
          { at: [1, 0.2], x: 1425, y: 396, w: 268, h: 30 },
          { at: [1, 1.0], x: 1425, y: 820, w: 270, h: 30 },
        ],
        lift: { at: [1, 1.9], x: 1425, y: 1005, w: 267, h: 37 },
      },
      [
        say(0.2, 'Even the booking form is a picture.', 'Hasta el formulario de reserva es un dibujo.'),
        say(0, 'The dates, the prices, the button: all pixels.', 'Las fechas, los precios, el botón: todo píxeles.'),
      ],
      { min: 6 },
    ),
    anim(
      'lego',
      'LegoVsPhoto',
      {
        photo: 'post/towers-page.jpg',
        blocks: [L('header', 'cabecera'), L('image', 'imagen'), L('text', 'texto'), L('button', 'botón')],
        builtLabel: L('A normal page: built', 'Una página normal: construida'),
        drawnLabel: L('Flipbook: drawn', 'Flipbook: dibujada'),
        photoDelay: 3.2,
      },
      [
        say(0.2, 'A normal web page is built from pieces a programmer fits together.', 'Una web normal se monta con piezas que encaja un programador.'),
        say(0, 'Here, nobody designed a page for those towers. It exists because you clicked.', 'Aquí nadie diseñó una página para esas torres. Existe porque hiciste clic.'),
      ],
    ),
    anim(
      'booked',
      'Footage',
      {
        ...SRC,
        chip: CHIP,
        keys: [
          { at: 0, v: 11.5, cx: 1560, cy: 860, z: 1.2 },
          { at: [0, 1.2], v: 12.15, cx: 1560, cy: 880, z: 1.2 },
          // Hard cut from the Confirm click to the finished "You're booked" page.
          { at: [0, 1.25], v: 13.0, cx: 470, cy: 430, z: 1.0 },
          { at: [1, 0], v: 13.3, cx: 470, cy: 430, z: 1.0 },
        ],
      },
      [
        say(0.2, "Press Confirm, and it draws a page saying you're booked.", 'Pulsas Confirmar y dibuja una página que dice que ya has reservado.'),
        say(0, "Nobody booked anything: it's just another picture.", 'Nadie ha reservado nada: es solo otro dibujo.'),
      ],
    ),
    anim(
      'pay',
      'Footage',
      {
        ...SRC,
        chip: CHIP,
        chipRight: true,
        chipLater: { text: L('Flipbook demo · pre-generated, sped up', 'Demo de Flipbook · pregrabada y acelerada'), at: [1, 0] },
        keys: [
          { at: 0, v: 11.55, cx: 1560, cy: 820, z: 1.2 },
          { at: [1, -0.05], v: 11.6, cx: 1560, cy: 820, z: 1.2 },
          // Hard cut to the Notre-Dame page, where the model's text came out garbled.
          { at: [1, 0], v: 3.5, cx: 260, cy: 690, z: 1.55 },
          { at: [1, 4], v: 3.6, cx: 260, cy: 700, z: 1.6 },
        ],
        tag: { text: '€32?', at: [0, 0.6], x: 1290, y: 835 },
        rings: [
          { at: [1, 3.6], x: 60, y: 592, w: 262, h: 70 },
          { at: [1, 4.2], x: 60, y: 750, w: 262, h: 44 },
        ],
        cameos: [{ pose: 'sceptical', at: [0, 'pay'], dur: 2.4 }],
      },
      [
        say(0.2, 'Would you pay with it? No.', '¿Pagarías con esto? No.', undefined, { emotion: 'curious' }),
        say(0, 'This demo is a sped-up recording, and its makers say the text, and even the facts, can come out wrong.', 'Esta demo es una grabación acelerada, y sus autores avisan de que el texto, y hasta los datos, pueden salir mal.'),
      ],
    ),
    ...(WITH_AGUI
      ? [
          anim(
            'agui',
            'Footage',
            {
              ...AGUI,
              chip: L('My demo · a real chat app', 'Mi demo · un chat de verdad'),
              keys: [
                // z 0.85 = the whole 1080 px width fits the 936 px stage (no edge cut off);
                // z 1.35 anchored left = the widget card whole, filling the stage.
                // Line 0: the request typed at a human pace (~9 characters/s).
                { at: 0, v: 2.1, cx: 540, cy: 490, z: 0.85 },
                { at: [0, 0.5], v: 2.5, cx: 540, cy: 490, z: 0.85 },
                { at: [1, 0.2], v: 3.9, cx: 540, cy: 490, z: 0.85 },
                // Line 1: sent on "you ask", hard cut to the calculator after the send, the amount
                // slider dragged on "really recalculates", hard cut back to the whole chat.
                { at: [1, 0.6], v: 4.6, cx: 540, cy: 490, z: 0.85 },
                { at: [1, 1.4], v: 5.6, cx: 540, cy: 490, z: 0.85 },
                { at: [1, 3.2], v: 5.85, cx: 540, cy: 490, z: 0.85 },
                { at: [1, 3.25], v: 6.15, cx: 540, cy: 490, z: 0.85 },
                { at: [1, 3.8], v: 6.5, cx: 540, cy: 490, z: 0.85 },
                { at: [1, 6.4], v: 9.6, cx: 540, cy: 490, z: 0.85 },
                { at: [1, 6.45], v: 10.5, cx: 540, cy: 490, z: 0.85 },
                // Line 2: "apply" typed, hard cut past the wait to the form, filled at real speed.
                { at: [2, 0], v: 10.9, cx: 540, cy: 490, z: 0.85 },
                { at: [2, 1.6], v: 12.4, cx: 540, cy: 490, z: 0.85 },
                { at: [2, 1.65], v: 18.75, cx: 540, cy: 490, z: 0.85 },
                { at: [3, 0], v: 20.3, cx: 540, cy: 490, z: 0.85 },
                // Line 3: hard cut to the whole chat on "AG-UI": the form finished and submitted
                // (slowed), the card appears; then held whole.
                { at: [3, 0.05], v: 20.35, cx: 540, cy: 490, z: 0.85 },
                { at: [3, 3.8], v: 22.15, cx: 540, cy: 490, z: 0.85 },
                { at: [3, 6], v: 24.3, cx: 540, cy: 490, z: 0.85 },
              ],
              tag: { text: 'AG-UI', at: [3, 0.1], x: 790, y: 85 },
            },
            [
              say(0.2, 'So can a page made by an AI really work today? Yes, if it picks real pieces instead of drawing them.', '¿Puede funcionar hoy de verdad una página hecha por una IA? Sí, si elige piezas reales en vez de dibujarlas.'),
              say(0, 'In a demo I built, you ask for a loan payment, and it pulls up a calculator that really recalculates.', 'En una demo que hice, pides la cuota de un préstamo y saca una calculadora que recalcula de verdad.'),
              say(0, 'Ask to apply, and you get a real form, made of code, not pixels.', 'Pide solicitarlo y te sale un formulario de verdad, hecho de código, no de píxeles.'),
              say(0, 'AG-UI is the protocol that lets the AI ask your app for a real piece.', 'AG-UI es el protocolo que deja a la IA pedirle a tu app una pieza real.', { en: 'A G U I is the protocol that lets the AI ask your app for a real piece.' }),
            ],
          ),
        ]
      : []),
    anim(
      'verdict',
      'Footage',
      {
        ...SRC,
        chip: CHIP,
        keys: [
          { at: 0, v: 13.7, cx: 300, cy: 700, z: 1.0 },
          { at: [1, 5], v: 14.3, cx: 1300, cy: 700, z: 1.0 },
        ],
        quote: { text: L('Drawn, not built.', 'Dibujado, no construido.'), at: [1, 0.8] },
      },
      [
        say(0.2, 'Still, I think pages are heading toward drawn, not built:', 'Aun así, creo que las páginas van hacia dibujadas, no construidas:', undefined, { emotion: 'confident' }),
        say(0, 'no one designs a page for every place in the world, but an AI can draw one when you click.', 'nadie diseña una página para cada sitio del mundo, pero una IA puede dibujarla cuando haces clic.', undefined, { emotion: 'confident' }),
      ],
      { min: 7 },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', 'Más en javieraguilar.ai')]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
