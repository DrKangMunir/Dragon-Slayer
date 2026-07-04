// ============================================================
// DRAGON SLAYER - Game Engine
// ============================================================

const ITEM_DB = { ...WEAPONS, ...ARMORS, ...ACCESSORIES };
const SAVE_KEY = "dragonSlayerSave";

let state = null;   // persistent player/game state
let battle = null;  // transient combat state, rebuilt each fight

// ---------- Utility ----------
const $ = sel => document.querySelector(sel);
const rand = (min, max) => Math.random() * (max - min) + min;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(el => el.classList.remove("active"));
  $(id).classList.add("active");
}

function computeStats(s) {
  const job = JOBS[s.jobId];
  const lvlBonus = s.level - 1;
  const stats = {
    maxHp: job.base.hp + job.growth.hp * lvlBonus,
    maxMp: job.base.mp + job.growth.mp * lvlBonus,
    atk: job.base.atk + job.growth.atk * lvlBonus,
    def: job.base.def + job.growth.def * lvlBonus,
    mag: job.base.mag + job.growth.mag * lvlBonus,
    spd: job.base.spd + job.growth.spd * lvlBonus,
    crit: job.base.crit + job.growth.crit * lvlBonus
  };
  ["weapon", "armor", "accessory"].forEach(slot => {
    const itemId = s.equipped[slot];
    const item = itemId && ITEM_DB[itemId];
    if (!item) return;
    for (const key of ["atk", "def", "mag", "spd", "crit"]) if (item[key]) stats[key] += item[key];
    if (item.hp) stats.maxHp += item.hp;
    if (item.mp) stats.maxMp += item.mp;
  });
  return stats;
}

function refreshDerivedStats(fullHeal) {
  const stats = computeStats(state);
  const hpRatio = state.hp !== undefined ? state.hp / state.stats.maxHp : 1;
  const mpRatio = state.mp !== undefined ? state.mp / state.stats.maxMp : 1;
  state.stats = stats;
  state.hp = fullHeal ? stats.maxHp : Math.round(clamp(hpRatio, 0, 1) * stats.maxHp);
  state.mp = fullHeal ? stats.maxMp : Math.round(clamp(mpRatio, 0, 1) * stats.maxMp);
}

function save() {
  const data = {
    name: state.name, jobId: state.jobId, level: state.level, xp: state.xp, xpToNext: state.xpToNext,
    gold: state.gold, inventory: state.inventory, equipped: state.equipped, stageIndex: state.stageIndex
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) { return null; }
}

// ---------- Title ----------
function renderTitle() {
  const hasSave = !!loadSave();
  $("#continue-btn").style.display = hasSave ? "inline-block" : "none";
  showScreen("#screen-title");
}

$("#new-game-btn").addEventListener("click", () => {
  state = {
    name: "", jobId: null, level: 1, xp: 0, xpToNext: 50, gold: 80,
    inventory: { owned: ["health_potion", "health_potion", "mana_potion"] },
    equipped: { weapon: null, armor: null, accessory: null },
    stageIndex: 0
  };
  showScreen("#screen-name");
  $("#name-input").value = "";
  $("#name-input").focus();
});

$("#continue-btn").addEventListener("click", () => {
  const data = loadSave();
  if (!data) return;
  state = data;
  refreshDerivedStats(true);
  goToHub();
});

// ---------- Name ----------
$("#name-form").addEventListener("submit", e => {
  e.preventDefault();
  const val = $("#name-input").value.trim();
  state.name = val || "Wanderer";
  renderJobSelect();
});

// ---------- Job Select ----------
function renderJobSelect() {
  const wrap = $("#job-cards");
  wrap.innerHTML = Object.values(JOBS).map(job => `
    <div class="job-card" data-job="${job.id}">
      <div class="job-emoji">${job.emoji}</div>
      <h3>${job.name}</h3>
      <p class="job-tagline">${job.tagline}</p>
      <p class="job-desc">${job.desc}</p>
      <div class="job-stats">
        HP ${job.base.hp} &nbsp; MP ${job.base.mp} &nbsp; ATK ${job.base.atk} &nbsp; DEF ${job.base.def} &nbsp; MAG ${job.base.mag} &nbsp; SPD ${job.base.spd}
      </div>
      <div class="job-skill"><strong>${job.skill.name}:</strong> ${job.skill.desc}</div>
      <button class="btn primary choose-job-btn" data-job="${job.id}">Choose ${job.name}</button>
    </div>
  `).join("");
  wrap.querySelectorAll(".choose-job-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.jobId = btn.dataset.job;
      const job = JOBS[state.jobId];
      state.inventory.owned.push(job.startWeapon, job.startArmor);
      state.equipped.weapon = job.startWeapon;
      state.equipped.armor = job.startArmor;
      refreshDerivedStats(true);
      renderStoryScreen({
        title: "Eldermoor",
        paragraphs: STORY.intro,
        buttonText: "Begin Training",
        onContinue: () => renderStoryScreen({
          title: "The Training Yard",
          paragraphs: DRAGONS[0].introText,
          buttonText: "Enter the Yard",
          onContinue: () => startBattle(0)
        })
      });
    });
  });
  showScreen("#screen-job");
}

// ---------- Generic Story Screen ----------
function renderStoryScreen({ title, paragraphs, buttonText, onContinue }) {
  $("#story-title").textContent = title;
  $("#story-text").innerHTML = paragraphs.map(p => `<p>${p}</p>`).join("");
  const btn = $("#story-continue-btn");
  btn.textContent = buttonText;
  const newBtn = btn.cloneNode(true);
  btn.parentNode.replaceChild(newBtn, btn);
  newBtn.addEventListener("click", onContinue);
  showScreen("#screen-story");
}

// ---------- Hub ----------
function goToHub() {
  save();
  const dragon = DRAGONS[state.stageIndex];
  const finished = state.stageIndex >= DRAGONS.length;
  $("#hub-name").textContent = state.name;
  $("#hub-level").textContent = state.level;
  $("#hub-gold").textContent = state.gold;
  $("#hub-job").textContent = JOBS[state.jobId].name;
  $("#hub-next-label").textContent = finished
    ? "You have slain every dragon. The realm is at peace."
    : `Next: ${dragon.name}, ${dragon.title} — ${dragon.location}`;
  $("#hub-fight-btn").style.display = finished ? "none" : "inline-block";
  showScreen("#screen-hub");
}

$("#hub-armory-btn").addEventListener("click", renderArmory);
$("#hub-fight-btn").addEventListener("click", () => {
  const dragon = DRAGONS[state.stageIndex];
  renderStoryScreen({
    title: `${dragon.location}`,
    paragraphs: dragon.introText,
    buttonText: "Fight!",
    onContinue: () => startBattle(state.stageIndex)
  });
});

// ---------- Armory ----------
function itemCardHtml(itemId, opts) {
  const item = ITEM_DB[itemId];
  const equipped = opts.equippedId === itemId;
  const statBits = ["atk", "def", "mag", "spd", "crit", "hp", "mp"]
    .filter(k => item[k]).map(k => `${k.toUpperCase()} +${item[k]}`).join("  ");
  return `
    <div class="item-card ${equipped ? "equipped" : ""}" data-item="${itemId}" data-slot="${opts.slot}">
      <div class="item-name">${item.name} ${equipped ? "✅" : ""}</div>
      <div class="item-stats">${statBits}</div>
      <button class="btn small ${equipped ? "" : "equip-btn"}" data-item="${itemId}" data-slot="${opts.slot}" ${equipped ? "disabled" : ""}>
        ${equipped ? "Equipped" : "Equip"}
      </button>
    </div>`;
}

function shopCardHtml(itemId, dbKey) {
  const item = ITEM_DB[itemId] || ITEMS[itemId];
  const owned = state.inventory.owned.includes(itemId);
  const isConsumable = dbKey === "items";
  const statBits = ["atk", "def", "mag", "spd", "crit", "hp", "mp"]
    .filter(k => item[k]).map(k => `${k.toUpperCase()} +${item[k]}`).join("  ") || (item.heal ? `Heal ${item.heal}` : "") + (item.mana ? ` Mana ${item.mana}` : "");
  const disabled = (!isConsumable && owned) || state.gold < item.price;
  const label = !isConsumable && owned ? "Owned" : `Buy (${item.price}g)`;
  return `
    <div class="item-card">
      <div class="item-name">${item.name}</div>
      <div class="item-stats">${statBits}</div>
      <button class="btn small buy-btn" data-item="${itemId}" data-dbkey="${dbKey}" ${disabled ? "disabled" : ""}>${label}</button>
    </div>`;
}

function renderArmory() {
  const owned = state.inventory.owned;
  const ownedWeapons = owned.filter(id => WEAPONS[id]);
  const ownedArmors = owned.filter(id => ARMORS[id]);
  const ownedAccessories = owned.filter(id => ACCESSORIES[id]);

  $("#armory-weapons").innerHTML = ownedWeapons.map(id => itemCardHtml(id, { slot: "weapon", equippedId: state.equipped.weapon })).join("");
  $("#armory-armors").innerHTML = ownedArmors.map(id => itemCardHtml(id, { slot: "armor", equippedId: state.equipped.armor })).join("");
  $("#armory-accessories").innerHTML = ownedAccessories.length
    ? ownedAccessories.map(id => itemCardHtml(id, { slot: "accessory", equippedId: state.equipped.accessory })).join("")
    : `<p class="muted">No accessories owned yet. Buy some in the shop below.</p>`;

  $("#armory-gold").textContent = state.gold;

  $("#shop-weapons").innerHTML = Object.keys(WEAPONS).filter(id => WEAPONS[id].price > 0).map(id => shopCardHtml(id, "weapon")).join("");
  $("#shop-armors").innerHTML = Object.keys(ARMORS).filter(id => ARMORS[id].price > 0).map(id => shopCardHtml(id, "armor")).join("");
  $("#shop-accessories").innerHTML = Object.keys(ACCESSORIES).map(id => shopCardHtml(id, "accessory")).join("");
  $("#shop-items").innerHTML = Object.keys(ITEMS).map(id => shopCardHtml(id, "items")).join("");

  document.querySelectorAll(".equip-btn").forEach(btn => btn.addEventListener("click", () => {
    state.equipped[btn.dataset.slot] = btn.dataset.item;
    refreshDerivedStats(false);
    renderArmory();
  }));

  document.querySelectorAll(".buy-btn").forEach(btn => btn.addEventListener("click", () => {
    const itemId = btn.dataset.item;
    const dbkey = btn.dataset.dbkey;
    const item = ITEM_DB[itemId] || ITEMS[itemId];
    if (state.gold < item.price) return;
    if (dbkey === "items") {
      state.inventory.owned.push(itemId); // consumables can be bought multiple times, stored as repeated ids
    } else {
      if (state.inventory.owned.includes(itemId)) return;
      state.inventory.owned.push(itemId);
    }
    state.gold -= item.price;
    save();
    renderArmory();
  }));

  $("#armory-back-btn").onclick = () => goToHub();
  showScreen("#screen-armory");
}

// ---------- Battle ----------
function startBattle(stageIndex) {
  const template = DRAGONS[stageIndex];
  refreshDerivedStats(true);
  battle = {
    template,
    enemy: { curHp: template.hp, hp: template.hp, atk: template.atk, def: template.def, spd: template.spd, statuses: [] },
    round: 1,
    playerDefending: false,
    playerStatuses: [],
    locked: false
  };
  $("#battle-theme").className = "battle-bg " + template.theme;
  $("#enemy-emoji").textContent = template.emoji;
  $("#enemy-name").textContent = `${template.name}, ${template.title}`;
  logClear();
  logMsg(`${template.name} appears!`, "system");
  if (template.tutorial) {
    $("#tutorial-hint").style.display = "block";
  } else {
    $("#tutorial-hint").style.display = "none";
  }
  renderBattleUI();
  showScreen("#screen-battle");
}

function logClear() { $("#battle-log").innerHTML = ""; }
function logMsg(text, cls) {
  const div = document.createElement("div");
  div.className = "log-entry " + (cls || "");
  div.textContent = text;
  const log = $("#battle-log");
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

function renderBattleUI() {
  const job = JOBS[state.jobId];
  $("#player-emoji").textContent = job.emoji;
  $("#player-name-label").textContent = `${state.name} (Lv.${state.level} ${job.name})`;
  $("#player-hp-bar").style.width = `${clamp(state.hp / state.stats.maxHp, 0, 1) * 100}%`;
  $("#player-mp-bar").style.width = `${clamp(state.mp / state.stats.maxMp, 0, 1) * 100}%`;
  $("#player-hp-text").textContent = `${Math.max(0, Math.round(state.hp))}/${state.stats.maxHp}`;
  $("#player-mp-text").textContent = `${Math.max(0, Math.round(state.mp))}/${state.stats.maxMp}`;

  const enemy = battle.enemy;
  $("#enemy-hp-bar").style.width = `${clamp(enemy.curHp / enemy.hp, 0, 1) * 100}%`;
  $("#enemy-hp-text").textContent = `${Math.max(0, Math.round(enemy.curHp))}/${enemy.hp}`;

  $("#skill-btn").textContent = `${job.skill.name} (${job.skill.mpCost} MP)`;
  $("#skill-btn").disabled = state.mp < job.skill.mpCost;

  renderItemMenu();
}

function renderItemMenu() {
  const counts = {};
  state.inventory.owned.forEach(id => { if (ITEMS[id]) counts[id] = (counts[id] || 0) + 1; });
  const wrap = $("#item-menu");
  const ids = Object.keys(counts);
  wrap.innerHTML = ids.length
    ? ids.map(id => `<button class="btn small use-item-btn" data-item="${id}">${ITEMS[id].name} x${counts[id]}</button>`).join("")
    : `<p class="muted">No items.</p>`;
  wrap.querySelectorAll(".use-item-btn").forEach(btn => btn.addEventListener("click", () => useItem(btn.dataset.item)));
}

function statusText(kind) {
  return { attack: "attack", special: "special attack", buff: "buff", debuff: "debuff", drain: "drain", enrage: "enrage" }[kind] || kind;
}

function tickPlayerStatuses() {
  let msgs = [];
  battle.playerStatuses = battle.playerStatuses.filter(st => {
    if (st.type === "poison") {
      const dmg = Math.round(st.value);
      state.hp = clamp(state.hp - dmg, 0, state.stats.maxHp);
      msgs.push(`You take ${dmg} poison damage.`);
    }
    st.turns -= 1;
    return st.turns > 0;
  });
  return msgs;
}

function getPlayerSpd() {
  let spd = state.stats.spd;
  battle.playerStatuses.forEach(st => { if (st.type === "spdDown") spd *= (1 - st.value); });
  return spd;
}
function getEnemyDef() {
  let def = battle.enemy.def;
  battle.enemy.statuses.forEach(st => { if (st.type === "defUp") def *= (1 + st.value); });
  return def;
}

function playerAttackDamage(multiplier, useMag, defPierce) {
  const atkStat = useMag ? state.stats.mag : state.stats.atk;
  const enemyDef = getEnemyDef() * (1 - (defPierce || 0));
  let dmg = Math.max(1, atkStat * multiplier - enemyDef);
  dmg *= rand(0.9, 1.1);
  return dmg;
}

function rollCrit(critChance) { return Math.random() * 100 < critChance; }

function doPlayerAttack() {
  let dmg = playerAttackDamage(1.0, false, 0);
  let crit = rollCrit(state.stats.crit);
  if (crit) dmg *= 1.5;
  dmg = Math.round(dmg);
  battle.enemy.curHp = clamp(battle.enemy.curHp - dmg, 0, battle.enemy.hp);
  logMsg(`${state.name} attacks for ${dmg} damage!${crit ? " Critical hit!" : ""}`, "player");
}

function doPlayerSkill() {
  const job = JOBS[state.jobId];
  const skill = job.skill;
  state.mp -= skill.mpCost;
  const useMag = skill.type === "magic";
  let dmg = playerAttackDamage(skill.multiplier, useMag, skill.defPierce || 0);
  let crit = skill.guaranteedCrit || rollCrit(state.stats.crit);
  if (crit) dmg *= 1.5;
  dmg = Math.round(dmg);
  battle.enemy.curHp = clamp(battle.enemy.curHp - dmg, 0, battle.enemy.hp);
  logMsg(`${state.name} uses ${skill.name} for ${dmg} damage!${crit ? " Critical hit!" : ""}`, "player");
  if (skill.lifesteal) {
    const healed = Math.round(dmg * skill.lifesteal);
    state.hp = clamp(state.hp + healed, 0, state.stats.maxHp);
    logMsg(`${state.name} recovers ${healed} HP.`, "player");
  }
}

function useItem(itemId) {
  if (battle.locked) return;
  const idx = state.inventory.owned.indexOf(itemId);
  if (idx === -1) return;
  const item = ITEMS[itemId];
  state.inventory.owned.splice(idx, 1);
  if (item.heal) state.hp = clamp(state.hp + item.heal, 0, state.stats.maxHp);
  if (item.mana) state.mp = clamp(state.mp + item.mana, 0, state.stats.maxMp);
  logMsg(`${state.name} uses ${item.name}.`, "player");
  resolveRound(null);
}

function applyEnemyMove(move) {
  const enemy = battle.enemy;
  logMsg(move.label, "enemy");
  switch (move.kind) {
    case "attack":
    case "special": {
      let dmg = Math.max(1, enemy.atk * (move.multiplier || 1) - state.stats.def * (1 - (move.defPierce || 0)));
      dmg *= rand(0.9, 1.1);
      const hits = move.hits || 1;
      let total = 0;
      for (let i = 0; i < hits; i++) {
        let hitDmg = dmg * (hits > 1 ? 0.7 : 1);
        if (battle.playerDefending) hitDmg *= 0.5;
        hitDmg = Math.round(hitDmg);
        total += hitDmg;
      }
      state.hp = clamp(state.hp - total, 0, state.stats.maxHp);
      logMsg(`You take ${total} damage.`, "enemy");
      if (move.poisonChance && Math.random() < move.poisonChance) {
        battle.playerStatuses.push({ type: "poison", turns: 3, value: Math.round(enemy.atk * 0.4) });
        logMsg("You've been poisoned!", "status");
      }
      break;
    }
    case "drain": {
      let dmg = Math.max(1, enemy.atk * (move.multiplier || 1) - state.stats.def);
      dmg *= rand(0.9, 1.1);
      if (battle.playerDefending) dmg *= 0.5;
      dmg = Math.round(dmg);
      state.hp = clamp(state.hp - dmg, 0, state.stats.maxHp);
      const healed = Math.round(dmg * (move.lifesteal || 0.5));
      enemy.curHp = clamp(enemy.curHp + healed, 0, enemy.hp);
      logMsg(`You take ${dmg} damage. ${battle.template.name} recovers ${healed} HP.`, "enemy");
      break;
    }
    case "buff": {
      enemy.statuses.push({ type: "defUp", turns: move.turns, value: move.defUp });
      break;
    }
    case "debuff": {
      battle.playerStatuses.push({ type: "spdDown", turns: move.turns, value: move.spdDown });
      break;
    }
    case "enrage": {
      enemy.atk = Math.round(enemy.atk * 1.4);
      enemy.spd = Math.round(enemy.spd * 1.2);
      break;
    }
  }
}

function tickEnemyStatuses() {
  battle.enemy.statuses = battle.enemy.statuses.filter(st => (st.turns -= 1) > 0);
}

function endRoundChecks() {
  renderBattleUI();
  if (state.hp <= 0) { onDefeat(); return true; }
  if (battle.enemy.curHp <= 0) { onVictory(); return true; }
  return false;
}

function resolveRound(playerActionFn) {
  if (battle.locked) return;
  battle.locked = true;

  const playerGoesFirst = getPlayerSpd() + rand(-2, 2) >= battle.enemy.spd + rand(-2, 2);

  const doPlayer = () => { if (playerActionFn) playerActionFn(); };
  const doEnemy = () => {
    const move = battle.template.ai(battle.enemy, battle.round);
    applyEnemyMove(move);
  };

  if (playerGoesFirst) {
    doPlayer();
    if (endRoundChecks()) { battle.locked = false; return; }
    doEnemy();
    if (endRoundChecks()) { battle.locked = false; return; }
  } else {
    doEnemy();
    if (endRoundChecks()) { battle.locked = false; return; }
    doPlayer();
    if (endRoundChecks()) { battle.locked = false; return; }
  }

  const poisonMsgs = tickPlayerStatuses();
  poisonMsgs.forEach(m => logMsg(m, "status"));
  tickEnemyStatuses();
  battle.playerDefending = false;
  battle.round += 1;

  if (endRoundChecks()) { battle.locked = false; return; }

  battle.locked = false;
}

$("#attack-btn").addEventListener("click", () => resolveRound(doPlayerAttack));
$("#skill-btn").addEventListener("click", () => {
  const job = JOBS[state.jobId];
  if (state.mp < job.skill.mpCost) return;
  resolveRound(doPlayerSkill);
});
$("#defend-btn").addEventListener("click", () => resolveRound(() => {
  battle.playerDefending = true;
  state.mp = clamp(state.mp + 5, 0, state.stats.maxMp);
  logMsg(`${state.name} braces for impact.`, "player");
}));

// ---------- Victory / Defeat ----------
function onVictory() {
  const dragon = battle.template;
  logMsg(`${dragon.name} has been defeated!`, "system");
  if (dragon.tutorial) {
    renderStoryScreen({
      title: "Training Complete",
      paragraphs: dragon.victoryText,
      buttonText: "Begin the Journey",
      onContinue: () => {
        state.stageIndex = 1;
        renderStoryScreen({
          title: "Old Rowan's Map",
          paragraphs: STORY.hubWelcomeFirst,
          buttonText: "View Map",
          onContinue: () => goToHub()
        });
      }
    });
    return;
  }

  state.gold += dragon.gold;
  state.xp += dragon.xp;
  const levelUps = [];
  while (state.xp >= state.xpToNext) {
    state.xp -= state.xpToNext;
    state.level += 1;
    state.xpToNext = 50 + (state.level - 1) * 40;
    levelUps.push(state.level);
  }
  refreshDerivedStats(true);

  const rewardText = [
    ...dragon.victoryText,
    `You gained ${dragon.xp} XP and ${dragon.gold} gold.`
  ];
  if (levelUps.length) rewardText.push(`${state.name} reached level ${state.level}!`);

  state.stageIndex += 1;
  const isFinal = dragon.finalBoss;

  renderStoryScreen({
    title: `${dragon.name} Defeated`,
    paragraphs: rewardText,
    buttonText: isFinal ? "Return Home" : "Continue Your Journey",
    onContinue: () => goToHub()
  });
}

function onDefeat() {
  logMsg(`${state.name} has fallen...`, "system");
  showScreen("#screen-gameover");
}

$("#retry-btn").addEventListener("click", () => {
  refreshDerivedStats(true);
  startBattle(state.stageIndex);
});
$("#giveup-btn").addEventListener("click", () => {
  refreshDerivedStats(true);
  goToHub();
});

// ---------- Boot ----------
renderTitle();
