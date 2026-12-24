module.exports = (cut) => { cut('const id = `uv-anav-${useId().replace(/\\W/g, "")}`;', 'const uid = useId(), id = `uv-anav-${uid.replace(/\\W/g, "")}`;'); };
