// Zemod's Workshop: token light for effects flagged with flags.bloodhunter-extras.light
const MOD = "bloodhunter-extras";

function lightEffects(actor) {
  return actor.effects.filter(e => !e.disabled && e.getFlag(MOD, "light"));
}

async function syncLight(actor) {
  if (!actor) return;
  const effects = lightEffects(actor);
  for (const td of actor.getActiveTokens(false, true)) {
    if (!td.isOwner) continue;
    const prev = td.getFlag(MOD, "prevLight");
    if (!effects.length) {
      if (prev) {
        await td.update({ light: prev, [`flags.${MOD}.-=prevLight`]: null });
      }
      continue;
    }
    const best = { bright: 0, dim: 0 };
    let color = null, alpha = null;
    for (const e of effects) {
      const l = e.getFlag(MOD, "light");
      if (l.bright > best.bright) best.bright = l.bright;
      if (l.dim > best.dim) best.dim = l.dim;
      color ??= l.color; alpha ??= l.alpha;
    }
    const update = { light: { bright: Math.max(td.light.bright, best.bright), dim: Math.max(td.light.dim, best.dim) } };
    if (color) update.light.color = color;
    if (alpha != null) update.light.alpha = alpha;
    if (!prev) update[`flags.${MOD}.prevLight`] = td.light.toObject();
    await td.update(update);
  }
}

for (const hook of ["createActiveEffect", "deleteActiveEffect", "updateActiveEffect"]) {
  Hooks.on(hook, (effect, ...args) => {
    const actor = effect.parent;
    if (!(actor instanceof Actor)) return;
    if (!effect.getFlag(MOD, "light") && hook !== "deleteActiveEffect") return;
    const userId = args.at(-1);
    if (userId && userId !== game.user.id) return;
    syncLight(actor);
  });
}
