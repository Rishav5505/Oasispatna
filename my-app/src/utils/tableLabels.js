// On phones, tables with the class "ui-rtable" are shown as cards (see index.css).
// Each cell needs its column name, so it is copied from the header into data-label.
const label = () => {
  document.querySelectorAll('table.ui-rtable').forEach((table) => {
    const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
    table.querySelectorAll('tbody tr').forEach((tr) => {
      [...tr.children].forEach((td, i) => {
        if (td.colSpan === 1 && td.dataset.label !== heads[i]) td.dataset.label = heads[i] || '';
      });
    });
  });
};

export const watchTables = () => {
  const phone = window.matchMedia('(max-width: 639px)');
  let queued = false;
  const queue = () => {
    if (queued || !phone.matches) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; label(); });
  };
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  phone.addEventListener('change', queue);
  queue();
};
