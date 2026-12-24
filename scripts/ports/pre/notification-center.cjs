module.exports = (cut, VUE, edit) => {
  cut('</button> : card ?', '</button> : n.card ?');
  /* closing the menu clears `snoozing`, and Undo comes later: keep which one it was */
  edit((t) => t.replace(/  function snooze\(option: SnoozeOption\) \{\n[\s\S]*?\n  \}\n/, (m) => m.replace(/\bsnoozing\b/g, 'which').replace('{\n', '{\n    const which = snoozing;\n')));
};
