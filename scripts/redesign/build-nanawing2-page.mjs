// Assemble the Nanawing 2 homepage and gallery from their templates, shared family shell and page data below.
// Edit copy HERE (fleet, FAQ, description, share text) or in the template, never in site/nanawing2/index.html, then run:
//   node scripts/redesign/build-nanawing2-page.mjs && npm run assets:version
// The FAQ feeds both the visible answers and the FAQPage JSON-LD, so they cannot drift.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { familyNav, familyFooter } from '../brand-shell.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fleet = [
  ['sky-surfer', 'NanaSurfer', 'Pusher glider', 'Hand-launch it, cut the motor and see how far you can glide back to the strip.', 'Blue and white glider with the propeller behind the wing'],
  ['nanatrainer', 'NanaTrainer', 'High-wing trainer', 'Lower the flaps and practise touch-and-goes on the grass.', 'Blue and yellow high-wing trainer with a nose wheel'],
  ['nanasoar', 'NanaSoar', 'Powered sailplane', 'Climb under power, then use crow brakes to land on your mark.', 'White sailplane with orange tips and a long, slender wing'],
  ['nanadelta', 'NanaDelta', 'Flying wing', 'Bank into a broad turn and bring the wing in for a belly landing.', 'Swept flying wing with gold stripes and upright tips'],
  ['nanaedge', 'NanaEdge', 'Petrol aerobat', 'Pull up into a big loop and try to come out at the height you went in.', 'Red aerobatic plane with chequered wings and a tailwheel'],
  ['nana3d', 'Nana3D', '3D foam plane', 'Point the nose straight up and see how long you can hold a hover.', 'Blue and white foam plane with large control surfaces'],
  ['nanaracer', 'NanaRacer', 'Electric racer', 'Make a fast pass down the strip and give yourself room for the turn back.', 'Green and black racer with a white spinner'],
  ['nanajet', 'NanaJet', 'Electric ducted fan', 'Retract the wheels and listen to the fan as the jet sweeps past you.', 'Blue sport jet with swept wings and retractable wheels'],
];
const card = ([id, name, kind, line, alt]) => `            <li><a class="model" href="https://nanawing2.narenana.com/?play&amp;aircraft=${id}" target="_blank" rel="noopener" data-phone-share data-share-url="https://nanawing2.narenana.com/?play&amp;aircraft=${id}" data-share-heading="Send the ${esc(name)} to your computer">
              <img width="1280" height="720" loading="lazy" decoding="async" src="/assets/nanawing2/fleet-26/${id}.webp" alt="${esc(alt)}">
              <span class="type">${esc(kind)}</span>
              <h3>${esc(name)}</h3>
              <p>${esc(line)}</p>
              <span class="launch"><span class="only-wide">Fly the ${esc(name)}</span><span class="only-phone">Send plane link</span> <span aria-hidden="true">↗</span></span>
            </a></li>`;
const faq = [
  ['Is Nanawing 2 free?', ['Yes. Fly every plane on both fields for free in your browser. No install, no login and no ads.']],
  ['Which plane should I try first?', ['Try the NanaSurfer in calm air. Hand-launch it and fly a wide circuit. When it turns towards you, practise keeping the wings level. For your first runway take-off, pick the NanaTrainer.']],
  ['Can I use my RadioMaster or EdgeTX radio?', ['Yes. Connect your radio in USB joystick mode, open Controls in the hangar and follow the stick prompts. Set trim and expo on your radio. You can also assign switches for the landing gear and flaps.']],
  ['How do I earn an A in the landing challenge?', ['Touch down inside the solid circle, within 3 m of the cross. Descend at 0.6 m/s or less and land safely without a bounce.', 'For a B or better, land within 8 m of the centre, descending at 1.5 m/s or less, with at most 1 bounce. Your lowest grade counts. A hard landing earns at most a B. Miss any B target, land off the runway or crash and you get a C.', 'In free flight, you can practise with wind and land without a grade.'], 'grades'],
  ['How do I watch a flight again?', ['Open My flights in the same browser you flew in. Pick a flight and press Play to watch from the start. Drag the playhead back to a turn or landing and try another camera angle.', 'You can return to your 10 most recent flights in this browser. Online recordings stay on the server for up to 30 days after upload. Download a video to keep a favourite clip.']],
  ['Who can see my flights?', ['By default, anyone can watch your flight in the gallery once you’ve spent at least 30 seconds in the air and landed or crashed. Pilots can also make videos of public flights in the simulator.', 'Before take-off, turn off “Share in the public gallery” to keep new recordings between you and the site owner. Turn off “Save flight telemetry on the server” to keep them in this browser only.'], 'sharing'],
  ['Can I share a flight on social media?', ['Yes. In the replay, choose a start and end point up to a minute apart. Pick a camera or let Auto cut switch views. Choose a vertical or wide clip and select Create video. Download it with sound or use Share video on supported devices.']],
  ['Can I fly offline?', ['Yes. Start a flight while you’re online. In Settings, wait for “Available offline on this device” before you disconnect. You’ll need a connection to browse the public gallery.']],
  ['Can I fly on a phone?', ['Fly Nanawing 2 on a computer or a large tablet with a keyboard, gamepad or USB RC radio. On a phone, tap “Send it to your computer” to save the link for later. To fly on your phone now, try Nanawing, the FPV sim with two on-screen sticks.']],
  ['Will my own RC plane fly the same way?', ['Your model will handle differently. Use the sim to practise judging the turn onto final, keeping the wings level and easing back before the wheels touch.']],
];
const faqHtml = faq.map(([q, a, id]) => `            <details${id ? ` id="${esc(id)}"` : ''}><summary>${esc(q)}</summary><div>${a.map((p) => `<p>${esc(p)}</p>`).join('')}</div></details>`).join('\n');
const description = 'Fly RC planes free in your browser with a keyboard or your radio. Try the landing challenge, replay your touchdown and share a video. No install, no login.';
const share = 'Fly a circuit at Alpine Ridge, replay your landing with the sticks in view and share a clip with your flying friends. Free in your browser, no install or login.';
const url = 'https://www.narenana.com/nanawing2/';
const jsonld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebPage', '@id': url + '#page', url, name: 'Nanawing 2: free RC plane simulator in your browser', description, inLanguage: 'en', isPartOf: { '@id': 'https://www.narenana.com/#website' }, about: { '@id': 'https://nanawing2.narenana.com/#app' }, primaryImageOfPage: 'https://www.narenana.com/assets/nanawing2/alpine-share.jpg', breadcrumb: { '@id': url + '#breadcrumbs' } },
    { '@type': 'BreadcrumbList', '@id': url + '#breadcrumbs', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.narenana.com/' }, { '@type': 'ListItem', position: 2, name: 'Nanawing 2', item: url }] },
    { '@type': 'SoftwareApplication', '@id': 'https://nanawing2.narenana.com/#app', name: 'Nanawing 2', url: 'https://nanawing2.narenana.com/?play', applicationCategory: 'GameApplication', operatingSystem: 'Web browser (Windows, macOS, Linux, ChromeOS) on a computer or a large tablet', browserRequirements: 'Requires WebGL2. No install, no login.', description, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@id': 'https://www.narenana.com/#org' } },
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.join(' ') } })) },
  ],
};
for (const [k, v] of [['description', description], ['share', share]]) console.log(k, v.length);
// Install before the first resource without another blocking network request.
const errorListener = readFileSync(new URL('./nanawing2-errors.js', import.meta.url), 'utf8').trim();
const shell = file => readFileSync(new URL(file, import.meta.url), 'utf8')
  .replace('@@ERRORS@@', () => errorListener)
  .replace('@@HEADER@@', '    ' + familyNav({ home: '', avatar: '/assets/family/avatar.jpg' }))
  .replace('@@FOOTER@@', '    ' + familyFooter({ home: '' }));
const html = shell('./nanawing2-page.template.html')
  .replace('@@FLEET@@', fleet.map(card).join('\n'))
  .replace('@@FAQ@@', faqHtml)
  .replace('@@DESCRIPTION@@', esc(description))
  .replaceAll('@@SHARE@@', esc(share))
  .replace('@@JSONLD@@', JSON.stringify(jsonld, null, 2).replace(/</g, '\\u003c'));
if (/@@[A-Z]+@@/.test(html)) throw new Error('unfilled placeholder');
mkdirSync(join(ROOT, 'site', 'nanawing2'), { recursive: true });
writeFileSync(join(ROOT, 'site', 'nanawing2', 'index.html'), html);
console.log('written', html.length, 'bytes');

const galleryDescription = 'Watch public RC flights in Nanawing 2. Find your plane, replay a landing from different angles and like your favourite flights on your phone or computer.';
const gallerySchema = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Nanawing 2 flight gallery',
  url: 'https://www.narenana.com/nanawing2/gallery/',
  description: galleryDescription,
  isPartOf: { '@type': 'WebPage', url: 'https://www.narenana.com/nanawing2/', name: 'Nanawing 2' },
};
const gallery = shell('./nanawing2-gallery.template.html')
  .replaceAll('@@DESCRIPTION@@', esc(galleryDescription))
  .replace('@@JSONLD@@', JSON.stringify(gallerySchema, null, 2).replace(/</g, '\\u003c'));
if (/@@[A-Z]+@@/.test(gallery)) throw new Error('unfilled gallery placeholder');
const galleryDir = join(ROOT, 'site', 'nanawing2', 'gallery');
mkdirSync(galleryDir, { recursive: true });
writeFileSync(join(galleryDir, 'index.html'), gallery);
console.log('written gallery', gallery.length, 'bytes');
