// Paths are relative to the public assets directory. Only the fixed right-hand
// labels can travel in a report. Changing a content hash does not change a label.
export const nw2Assets = {
  'family/avatar.jpg': 'avatar',
  'family/fonts.css': 'fonts-css',
  'family/shell.css': 'shell-css',
  'family/share.css': 'share-css',
  'family/nw2-links.js': 'links-js',
  'family/BarlowCondensed-800.woff2': 'barlow-800',
  'family/DMSans-400.woff2': 'dm-sans-400',
  'night.css': 'night-css',
  'night.js': 'night-js',
  'nanawing2/gallery.css': 'gallery-css',
  'nanawing2/gallery.js': 'gallery-js',
  'nanawing2/home.css': 'home-css',
  'nanawing2/home.js': 'home-js',
  'nanawing2/field-club.webp': 'club',
  'nanawing2/field-ridge.webp': 'ridge',
  'nanawing2/replays/alpine-turn.webp': 'alpine-turn',
  'nanawing2/replays/takeoff.webp': 'takeoff',
  ...Object.fromEntries(['a', 'b', 'c'].map(grade => ['nanawing2/touchdown-' + grade + '.webp', 'grade-' + grade])),
  ...Object.fromEntries(['sky-surfer', 'nanatrainer', 'nanasoar', 'nanadelta', 'nanaedge', 'nana3d', 'nanaracer', 'nanajet']
    .map(model => ['nanawing2/fleet-26/' + model + '.webp', model])),
}
