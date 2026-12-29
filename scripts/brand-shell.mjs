// Static, accessible navigation shared by independent product builds.
// cta: optional primary button ({label, href, newTab}) shown on desktop and
// mobile, e.g. the homepage's "Fly FPV". Omit it and the output is unchanged.
// avatar: the header image URL; the website passes a literal versioned
// /assets/family/avatar.jpg?v=… so scripts/version-assets.mjs keeps it current.
// contactArrow: "Get in touch" arrow. The homepage passes '↓' because there
// the link scrolls to #contact on the same page, like its other in-page links.
export function familyNav({active='',home='https://www.narenana.com',assets='/assets/family',avatar=assets+'/avatar.jpg',cta=null,contactArrow='↗'}={}) {
  const links=[['nanawing','Nanawing','FPV simulator','https://sim.narenana.com/'],['nanawing2','Nanawing 2','Line-of-sight simulator','https://nanawing2.narenana.com/'],['wings','Wings','Compare RC plane prices',home+'/wings/'],['logs','Log viewer','Replay your flight logs',home+'/log-viewer/']];
  const items=links.map(([id,name,desc,url])=>`<a href="${url}"${id===active?' aria-current="page"':''}><span>${name}</span><small>${desc}</small></a>`).join('');
  const button=cta?`<a class="nn-cta" href="${cta.href}"${cta.newTab?' target="_blank" rel="noopener"':''}>${cta.label} <span aria-hidden="true">↗</span></a>`:'';
  return `<header class="nn-header"><div class="nn-bar"><a class="nn-brand" href="${home}/" aria-label="narenana home"><img src="${avatar}" width="40" height="40" alt="">narenana<span>.</span></a><nav class="nn-desktop" aria-label="Products">${items}</nav><a class="nn-event" href="https://sim.narenana.com/tournament/"><span>Tournament</span><small>Estate Run</small></a><a class="nn-contact" href="${home}/#contact">Get in touch ${contactArrow}</a>${button}<details class="nn-mobile"><summary>Menu</summary><nav aria-label="Products">${items}<a href="${home}/#contact"><span>Get in touch ${contactArrow}</span><small>Meet the pilot</small></a></nav></details></div></header>`;
}
export function familyFooter({home='https://www.narenana.com'}={}){return `<footer class="nn-footer"><div><a class="nn-wordmark" href="${home}/">narenana<span>.</span></a><p>Free sims and tools for RC pilots.</p></div><nav aria-label="More from narenana"><a href="https://sim.narenana.com/tournament/#leaderboard">Tournament leaderboard</a><a href="https://sim.narenana.com/guides/">FPV flying guides</a><a href="${home}/wings/browse/">Find your next wing</a><a href="${home}/log-viewer/guides/">Flight-log guides</a><a href="https://www.youtube.com/@narenana">YouTube ↗</a><a href="${home}/#contact">Get in touch ↗</a></nav></footer>`}
