module.exports = { vue: { 'ShareDialog.vue': [[/roleSelect\(\n(\s+)p\.role,/, (_, s) => `roleSelect(\n${s}p.role as Role,`]] } };
