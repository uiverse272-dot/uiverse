module.exports = (cut, VUE, edit) => {
  cut('value={code} onChange', 'data-hold value={code} onChange');
};
