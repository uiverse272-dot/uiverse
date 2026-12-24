module.exports = (cut) => {
  cut('{...props("phone")} type="tel"', '{...props("phone")} value={values.phone} data-hold="" type="tel"');
};
