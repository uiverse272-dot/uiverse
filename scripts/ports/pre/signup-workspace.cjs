module.exports = (cut, VUE, edit) => {
  cut('placeholder="moss-fern" value={address}', 'placeholder="moss-fern" data-hold value={address}');
  cut('const answer = await onCreate({ name: name.trim(), address, color });', 'const asked = address;\n    const answer = await onCreate({ name: name.trim(), address: asked, color });');
  cut('`${address}.${host} is yours.`', '`${asked}.${host} is yours.`');
};
