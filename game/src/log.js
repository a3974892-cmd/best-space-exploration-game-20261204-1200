// Farlight Salvage: the discovery log. The game appends entries; this module
// owns the list and the DOM list that shows it.

export function makeLog(listEl) {
  return {
    el: listEl,
    entries: [],
    add(text) {
      const now = new Date();
      const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      this.entries.unshift({ stamp, text });
      if (this.entries.length > 7) this.entries.pop();
      this.render();
    },
    // Used by screenshot setups: fixed entries with fixed stamps, no clock.
    seed(entries) {
      this.entries = entries.map(([stamp, text]) => ({ stamp, text }));
      this.render();
    },
    render() {
      this.el.innerHTML = this.entries
        .map((e) => `<li><span class="t">${e.stamp}</span>${e.text}</li>`)
        .join('');
    },
  };
}
