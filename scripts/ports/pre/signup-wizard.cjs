module.exports = (cut, VUE, edit) => {
  cut('spellCheck={false} value={address}', 'spellCheck={false} data-hold value={address}'); cut('value={draft}', 'data-hold value={draft}');
};
