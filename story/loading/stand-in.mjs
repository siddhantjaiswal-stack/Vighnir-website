/* A plain stand-in: the name on the ground colour, breathing, and a fade. */
export function mount(host, { light, reduced }) {
  const el = document.createElement('div');
  el.style.cssText = `position:absolute;inset:0;display:grid;place-items:center;font:600 32px/1 "Fraunces Variable",Georgia,serif;background:${light ? '#F6F3FC;color:#120A20' : '#0B0614;color:#F3EFFB'}`;
  el.innerHTML = '<span>The Club</span>';
  host.append(el);
  if (!reduced) el.firstChild.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 600, direction: 'alternate', iterations: Infinity });
  return {
    finish: () => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(() => {}),
    destroy: () => { el.getAnimations({ subtree: true }).forEach((a) => a.cancel()); el.remove(); },
  };
}
