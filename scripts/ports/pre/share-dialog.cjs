module.exports = (cut, VUE, edit) => {
  cut('[...name].reduce', '[...name!].reduce');
  cut('ref={input} role="combobox"', 'ref={input} data-hold role="combobox"');
};
