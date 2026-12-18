// v14test4: legacy numeric ActiveEffect modes -> v14 string types.
// Actors already migrated this way; items/vehicles did not, so pack changes
// (mode:2) rendered with no selected type and the sheet showed the first
// option, "custom" -- and a form save could write that back.
const MODES={0:"custom",1:"multiply",2:"add",3:"downgrade",4:"upgrade",5:"override"};
export function migrateChangeTypes(changes){
  const list=Array.isArray(changes)?changes:(changes&&typeof changes==="object"?Object.values(changes):[]);
  for(const c of list){ if(c&&typeof c==="object"&&!c.type&&MODES[c.mode]) c.type=MODES[c.mode]; }
}
