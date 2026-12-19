import { $ } from './util.js';

export function initTabs() {
  const tabs = [$('t-quality'), $('t-down')];
  const panels = [$('p-quality'), $('p-down')];

  function show(i) {
    tabs.forEach((t, n) => {
      t.setAttribute('aria-selected', n === i);
      t.tabIndex = n === i ? 0 : -1;
      panels[n].hidden = n !== i;
    });
  }

  tabs.forEach((t, i) => {
    t.onclick = () => show(i);
    t.onkeydown = e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      show(n);
      tabs[n].focus();
    };
  });
}
