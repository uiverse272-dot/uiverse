module.exports = (cut, VUE, edit) => {
  cut('if (at.date !== date) setAt({ date, day: date, slot: at.slot });', 'useLayoutEffect(() => { if (at.date !== date) setAt({ date, day: date, slot: at.slot }); }, [date]);'); edit((t) => t.replace(/import \{ ([^}]*) \} from "react";/, 'import { useLayoutEffect, $1 } from "react";'));
};
