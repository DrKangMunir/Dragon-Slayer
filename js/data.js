// ============================================================
// DRAGON SLAYER - Game Data
// Jobs, Equipment, Items, Dragons, and Story text
// ============================================================

const JOBS = {
  warrior: {
    id: "warrior",
    name: "Warrior",
    emoji: "⚔️",
    tagline: "Steel and grit. Hits hard, stands firm.",
    desc: "A frontline fighter who overwhelms enemies with raw physical strength and heavy armor. Simple to play, hard to keep down.",
    base: { hp: 120, mp: 20, atk: 14, def: 12, mag: 2, spd: 8, crit: 5 },
    growth: { hp: 14, mp: 3, atk: 2, def: 2, mag: 0, spd: 1, crit: 0 },
    skill: { name: "Power Strike", mpCost: 8, type: "physical", multiplier: 1.8,
      desc: "A crushing blow dealing 180% ATK damage." },
    startWeapon: "rusty_sword",
    startArmor: "iron_plate"
  },
  mage: {
    id: "mage",
    name: "Mage",
    emoji: "🔮",
    tagline: "Arcane fire, glass cannon.",
    desc: "A spellcaster who shreds defenses with elemental magic. Fragile in melee, but skills hit devastatingly hard.",
    base: { hp: 78, mp: 60, atk: 6, def: 6, mag: 17, spd: 9, crit: 5 },
    growth: { hp: 7, mp: 8, atk: 1, def: 1, mag: 3, spd: 1, crit: 0 },
    skill: { name: "Fireball", mpCost: 12, type: "magic", multiplier: 2.0, defPierce: 0.5,
      desc: "Hurl a searing fireball that ignores 50% of enemy defense." },
    startWeapon: "apprentice_staff",
    startArmor: "cloth_robe"
  },
  rogue: {
    id: "rogue",
    name: "Rogue",
    emoji: "🗡️",
    tagline: "Fast, precise, deadly.",
    desc: "A quick striker who acts first and lands vicious critical hits. Rewards aggressive, sharp play.",
    base: { hp: 95, mp: 30, atk: 12, def: 8, mag: 4, spd: 17, crit: 20 },
    growth: { hp: 9, mp: 4, atk: 2, def: 1, mag: 0, spd: 2, crit: 1 },
    skill: { name: "Backstab", mpCost: 10, type: "physical", multiplier: 1.5, guaranteedCrit: true,
      desc: "A swift strike that always lands as a critical hit." },
    startWeapon: "twin_daggers",
    startArmor: "leather_armor"
  },
  paladin: {
    id: "paladin",
    name: "Paladin",
    emoji: "🛡️",
    tagline: "Balanced, resilient, holy.",
    desc: "A holy knight who blends defense with restorative magic. Forgiving for new players, sustains through long fights.",
    base: { hp: 110, mp: 40, atk: 11, def: 14, mag: 8, spd: 7, crit: 5 },
    growth: { hp: 11, mp: 5, atk: 2, def: 2, mag: 1, spd: 1, crit: 0 },
    skill: { name: "Holy Smite", mpCost: 14, type: "magic", multiplier: 1.4, lifesteal: 0.2,
      desc: "A righteous strike that heals you for 20% of the damage dealt." },
    startWeapon: "blessed_mace",
    startArmor: "holy_plate"
  }
};

const WEAPONS = {
  rusty_sword:        { name: "Rusty Sword", type: "weapon", atk: 5, price: 0 },
  iron_sword:          { name: "Iron Sword", type: "weapon", atk: 10, price: 60 },
  silver_blade:        { name: "Silver Blade", type: "weapon", atk: 16, crit: 5, price: 160 },
  dragonfang_sword:    { name: "Dragonfang Sword", type: "weapon", atk: 25, crit: 8, price: 420 },

  apprentice_staff:    { name: "Apprentice Staff", type: "weapon", mag: 5, price: 0 },
  runed_staff:         { name: "Runed Staff", type: "weapon", mag: 13, price: 160 },
  archmage_staff:      { name: "Archmage Staff", type: "weapon", mag: 22, mp: 10, price: 420 },

  twin_daggers:        { name: "Twin Daggers", type: "weapon", atk: 4, spd: 4, price: 0 },
  serrated_daggers:    { name: "Serrated Daggers", type: "weapon", atk: 9, spd: 6, crit: 10, price: 160 },
  shadowfang_daggers:  { name: "Shadowfang Daggers", type: "weapon", atk: 16, spd: 10, crit: 15, price: 420 },

  blessed_mace:        { name: "Blessed Mace", type: "weapon", atk: 6, mag: 4, price: 0 },
  war_hammer:          { name: "War Hammer", type: "weapon", atk: 15, def: 2, price: 160 },
  dragonslayer_hammer: { name: "Dragonslayer Hammer", type: "weapon", atk: 23, def: 4, price: 450 }
};

const ARMORS = {
  cloth_robe:          { name: "Cloth Robe", type: "armor", def: 4, mag: 3, price: 0 },
  leather_armor:       { name: "Leather Armor", type: "armor", def: 6, spd: 2, price: 0 },
  iron_plate:          { name: "Iron Plate", type: "armor", def: 10, price: 0 },
  holy_plate:          { name: "Holy Plate", type: "armor", def: 9, mag: 2, price: 0 },

  chainmail:           { name: "Chainmail", type: "armor", def: 15, price: 130 },
  mystic_robe:         { name: "Mystic Robe", type: "armor", def: 8, mag: 9, price: 160 },
  shadow_cloak:        { name: "Shadow Cloak", type: "armor", def: 9, spd: 6, crit: 5, price: 160 },
  dragon_scale_armor:  { name: "Dragon Scale Armor", type: "armor", def: 23, mag: 5, price: 420 }
};

const ACCESSORIES = {
  lucky_charm:      { name: "Lucky Charm", type: "accessory", crit: 8, price: 110 },
  vitality_ring:    { name: "Vitality Ring", type: "accessory", hp: 35, price: 110 },
  mana_crystal:     { name: "Mana Crystal", type: "accessory", mp: 25, price: 110 },
  guardian_amulet:  { name: "Guardian Amulet", type: "accessory", def: 7, price: 150 },
  swiftness_boots:  { name: "Swiftness Boots", type: "accessory", spd: 9, price: 150 }
};

const ITEMS = {
  health_potion:         { name: "Health Potion", type: "item", heal: 45, price: 20, desc: "Restores 45 HP." },
  greater_health_potion: { name: "Greater Health Potion", type: "item", heal: 110, price: 65, desc: "Restores 110 HP." },
  mana_potion:           { name: "Mana Potion", type: "item", mana: 30, price: 25, desc: "Restores 30 MP." },
  elixir:                { name: "Elixir", type: "item", heal: 9999, mana: 9999, price: 140, desc: "Fully restores HP and MP." }
};

// Story text
const STORY = {
  intro: [
    "For a thousand years, the kingdom of Eldermoor lived in peace under an ancient pact: the dragons of the old world would sleep, bound by a magical ember known as the Heartflame.",
    "But the pact has been broken. A power-hungry sorcerer stole the Heartflame from its vault, and one by one, the ancient dragons have begun to wake — hungry, furious, and free.",
    "You are a squire training under Old Rowan, the last living Dragon Warden. Today, he says, your training ends and your journey begins.",
    "\"The realm needs a new Dragon Slayer,\" Rowan tells you. \"Prove yourself against the whelp in the training yard — then go earn that title for real.\""
  ],
  jobIntro: [
    "Before you head to the yard, Rowan asks which path you'll walk as a warrior.",
    "Choose your calling. It will shape how you fight for the rest of your journey."
  ],
  tutorialIntro: [
    "The training yard is quiet except for the crackle of a small bonfire. Curled beside it is Ember, a dragon whelp no bigger than a hound — Rowan's oldest companion, kept around for exactly this purpose.",
    "\"Don't worry,\" Rowan chuckles, \"Ember's all bark. Show me you understand Attack, your Skill, Items, and Defend, and I'll send you off with my blessing.\""
  ],
  tutorialVictory: [
    "Ember yawns, flops over, and promptly falls asleep in the ash — more bored than beaten.",
    "Rowan claps you on the shoulder. \"Good instincts. Now the real dragons won't be nearly so forgiving. Head for Murkfen Bog — Grimjaw has been sighted there, poisoning the wells.\""
  ],
  hubWelcomeFirst: [
    "Rowan hands you a worn map with six locations circled in red ink, and a pouch of starting gold.",
    "\"Visit the armory before each fight,\" he says. \"Gold from your victories will let you buy better steel. You'll need it.\""
  ],
  ending: [
    "Bahamut Rex, the Dragon King, lets out a final, rattling breath — and the mountain falls silent for the first time in a generation.",
    "Amid the wreckage of his throne, you find it: the Heartflame, still warm, still glowing. As you lift it, the rage drains out of the air itself. Somewhere far below, the other dragons stir, blink, and finally, truly, sleep.",
    "You return to Eldermoor as the Heartflame's light rekindles the old pact. Old Rowan is waiting at the gate, older and prouder than you've ever seen him.",
    "\"Well now,\" he says, grinning. \"I suppose we'd better start calling you Dragon Slayer.\"",
    "And so, the realm remembers your name — the one who walked into the fire, and walked back out."
  ]
};

// Dragon stages, in order of appearance. Difficulty increases each stage.
const DRAGONS = [
  {
    id: "whelp",
    tutorial: true,
    name: "Ember",
    title: "the Dragon Whelp",
    emoji: "🐲",
    theme: "theme-training",
    location: "Training Yard",
    hp: 30, atk: 4, def: 1, spd: 4, xp: 0, gold: 0,
    introText: STORY.tutorialIntro,
    victoryText: STORY.tutorialVictory,
    ai(enemy, round) {
      return { kind: "attack", label: "Ember nips at you" };
    }
  },
  {
    id: "grimjaw",
    name: "Grimjaw",
    title: "the Bog Wyrm",
    emoji: "🐍",
    theme: "theme-bog",
    location: "Murkfen Bog",
    hp: 85, atk: 9, def: 4, spd: 6, xp: 60, gold: 60,
    introText: [
      "The bog reeks of rot and stagnant water. Wells across three villages have turned black overnight.",
      "Grimjaw rises from the muck, scales crusted with algae, eyes like dull green lanterns. \"Another morsel,\" it hisses."
    ],
    victoryText: [
      "Grimjaw collapses into the mud with a hiss that fades into silence. The poisoned wells will run clear again.",
      "Word of your victory spreads fast. Ahead, smoke rises from Emberpeak — Ashveil is next."
    ],
    ai(enemy, round) {
      if (round % 4 === 0) {
        return { kind: "special", label: "Grimjaw coils and lunges — Toxic Slam!", multiplier: 1.6, poisonChance: 1 };
      }
      return { kind: "attack", label: "Grimjaw bites at you", poisonChance: 0.3 };
    }
  },
  {
    id: "ashveil",
    name: "Ashveil",
    title: "the Inferno Drake",
    emoji: "🐉",
    theme: "theme-volcano",
    location: "Emberpeak Volcano",
    hp: 145, atk: 14, def: 6, spd: 9, xp: 120, gold: 130,
    introText: [
      "The mountain trail is scorched black. Heat shimmers off the rocks even at the summit's edge.",
      "Ashveil erupts from a fissure in a column of flame, wings unfurling like burning banners. \"You reek of ash already,\" it rumbles. \"Good. Saves me the trouble.\""
    ],
    victoryText: [
      "Ashveil's flames gutter out, and the volcano's tremors finally still.",
      "Cold wind carries down from the north — Frosthollow Glacier, where Frostmaw waits."
    ],
    ai(enemy, round) {
      if (round % 3 === 0) {
        return { kind: "special", label: "Ashveil rears back — Inferno Breath!", multiplier: 2.1, defPierce: 0.4 };
      }
      return { kind: "attack", label: "Ashveil claws at you" };
    }
  },
  {
    id: "frostmaw",
    name: "Frostmaw",
    title: "the Glacier Tyrant",
    emoji: "🦎",
    theme: "theme-glacier",
    location: "Frosthollow Glacier",
    hp: 210, atk: 16, def: 15, spd: 8, xp: 190, gold: 190,
    introText: [
      "Wind howls between walls of blue ice. Every breath burns cold in your lungs.",
      "Frostmaw doesn't roar — it simply watches you approach from atop a frozen throne, utterly still. \"Warm little thing,\" it finally says. \"Let's fix that.\""
    ],
    victoryText: [
      "The glacier groans as Frostmaw's icy throne cracks and crumbles behind it.",
      "Thunderheads gather on the horizon. Skyreach Spire calls — and with it, Voltarion."
    ],
    ai(enemy, round) {
      if (round % 4 === 0) {
        return { kind: "buff", label: "Frostmaw hunkers down — Frost Armor!", defUp: 0.5, turns: 3 };
      }
      if (round % 2 === 0) {
        return { kind: "debuff", label: "Frostmaw's gaze chills you — Icy Grip!", spdDown: 0.35, turns: 2 };
      }
      return { kind: "attack", label: "Frostmaw slams a frozen claw" };
    }
  },
  {
    id: "voltarion",
    name: "Voltarion",
    title: "the Storm Sovereign",
    emoji: "⚡",
    theme: "theme-storm",
    location: "Skyreach Spire",
    hp: 270, atk: 20, def: 11, spd: 19, xp: 270, gold: 250,
    introText: [
      "Lightning cracks around the spire's peak in an endless, deafening storm.",
      "Voltarion descends in a flash of white light, faster than thought. \"You'll need to be quicker than that,\" it crackles."
    ],
    victoryText: [
      "The storm breaks. For the first time in weeks, sunlight touches the spire.",
      "But the sky itself feels wrong now — something ancient stirs in the Umbral Rift. Nightshade."
    ],
    ai(enemy, round) {
      if (round % 3 === 0) {
        return { kind: "special", label: "Voltarion crackles — Chain Lightning!", multiplier: 0.8, hits: 2 };
      }
      return { kind: "attack", label: "Voltarion strikes like lightning" };
    }
  },
  {
    id: "nightshade",
    name: "Nightshade",
    title: "the Umbral Horror",
    emoji: "🌑",
    theme: "theme-umbral",
    location: "The Umbral Rift",
    hp: 330, atk: 24, def: 13, spd: 15, xp: 360, gold: 320,
    introText: [
      "The Rift is a tear in the world itself, edges leaking cold violet light. Sound doesn't carry here.",
      "Nightshade doesn't so much appear as un-hide, shadow peeling away from shadow. \"Give me your strength,\" it whispers, \"I'll make better use of it.\""
    ],
    victoryText: [
      "Nightshade unravels into smoke and silence. The Rift seals itself with a sound like a held breath released.",
      "Only one place is left on Rowan's map: Dragonspire Throne, seat of Bahamut Rex, the Dragon King."
    ],
    ai(enemy, round) {
      if (Math.random() < 0.5) {
        return { kind: "drain", label: "Nightshade drains at your essence — Shadow Drain!", multiplier: 1.1, lifesteal: 0.5 };
      }
      return { kind: "attack", label: "Nightshade lashes out with shadow" };
    }
  },
  {
    id: "bahamut",
    name: "Bahamut Rex",
    title: "the Dragon King",
    emoji: "🐉👑",
    theme: "theme-throne",
    location: "Dragonspire Throne",
    hp: 520, atk: 26, def: 18, spd: 16, xp: 1000, gold: 1000,
    finalBoss: true,
    introText: [
      "The throne room is vast, ringed in dead braziers that once held the Heartflame's light. At its center, coiled around a broken pedestal, lies Bahamut Rex.",
      "The Dragon King opens one enormous eye. \"So many of my children, fallen to one small creature,\" he rumbles, rising to his full, mountainous height. \"Let's see what's left of you when this is over.\""
    ],
    victoryText: STORY.ending,
    ai(enemy, round) {
      if (!enemy.enraged && enemy.curHp <= enemy.hp * 0.5) {
        enemy.enraged = true;
        return { kind: "enrage", label: "Bahamut Rex roars in fury — he's ENRAGED!" };
      }
      if (round % 3 === 0) {
        const label = enemy.enraged ? "Bahamut Rex unleashes Apocalypse Breath!" : "Bahamut Rex unleashes Elemental Roar!";
        return { kind: "special", label, multiplier: enemy.enraged ? 2.4 : 1.9, defPierce: 0.3 };
      }
      return { kind: "attack", label: "Bahamut Rex crashes down upon you" };
    }
  }
];
