// Crownward: Ashen Realms — Intertwined Political Sides + Morality System, 7 Main & 10 Side Quests
window.Story = (() => {
  const SIDES = {
    covenant: {
      id: "covenant",
      name: "Sunlit Covenant",
      icon: "🛡️",
      color: "#facc15",
      perk: "Shieldwall: Bastion Vanguard joins Spire battle & +15% Shrine/Fountain vigor."
    },
    syndicate: {
      id: "syndicate",
      name: "Ashen Syndicate",
      icon: "🗡️",
      color: "#f87171",
      perk: "Cutthroat Pact: +4 Sword Attack, +30% extra Crowns from enemies, Redcloak allies."
    },
    wardens: {
      id: "wardens",
      name: "Free Wardens",
      icon: "🌲",
      color: "#34d399",
      perk: "Pathfinder Oath: +15% Move Speed, +15 Max HP, Outrider allies at Spire."
    }
  };

  function getAlignmentTier(morality) {
    if (morality >= 60) return { label: "Radiant Paragon", kind: "good" };
    if (morality >= 25) return { label: "Sworn Justiciar", kind: "good" };
    if (morality > -25) return { label: "Grey Nomad", kind: "neutral" };
    if (morality > -60) return { label: "Cruel Marauder", kind: "evil" };
    return { label: "Dread Tyrant", kind: "evil" };
  }

  function getSideStanding(state, sideId) {
    return (state.sides && state.sides[sideId]) || 0;
  }

  function getLeadingSide(state) {
    if (state.swornSide && SIDES[state.swornSide]) return SIDES[state.swornSide];
    let best = null;
    let bestVal = 15;
    for (const id of Object.keys(SIDES)) {
      const v = getSideStanding(state, id);
      if (v > bestVal) {
        bestVal = v;
        best = SIDES[id];
      }
    }
    return best;
  }

  function getPriceMultiplier(morality, state = null) {
    let mult = 1.0;
    if (morality >= 25) mult = 0.85;
    else if (morality <= -25) mult = 1.2;
    if (state && state.swornSide === "covenant") mult *= 0.92;
    return mult;
  }

  function formatCost(base, morality, state = null) {
    return Math.max(1, Math.round(base * getPriceMultiplier(morality, state)));
  }

  function getQuestHint(state) {
    const f = state.flags;
    if (!f.metRowan) return "Speak with Commander Rowan (Sunlit Covenant) in Sunhaven Plaza.";
    if (!f.charter) return "Award the Royal Charter with Rowan — shapes both Politics & Morality.";
    if (!f.millOutcome) return "Travel south to Riverwatch Weir to resolve the Redcloak blockade.";
    if (!f.shrine) return "Explore Eldermist Forest (east) for the Moonwell Shrine & Free Wardens.";
    if (!f.sterlingResolved) return "Speak with Reeve Sterling about the treasury audit (mixed Political/Moral dilemma).";
    if (!state.swornSide) return "Swear allegiance to a Side (Covenant, Syndicate, or Wardens) via Rowan, Vane/Jax, or Fen!";
    if (!f.endingReached) return "March east into Obsidian Spire and confront Regent Vaelkor with your Side!";
    return "Your reign is written! Explore side quests across the 6 realms or open Ledger [Tab].";
  }

  function getQuestLists(state) {
    const f = state.flags;
    const herbs = f.herbCount || 0;
    const wisps = f.wispCount || 0;

    const mainQuests = [
      {
        title: "The Royal Charter (Covenant / Wardens / Syndicate)",
        done: !!f.charter,
        desc: f.charter === "brynn"
          ? "Backed Smith Brynn (+Sunlit Covenant, +Good)."
          : f.charter === "lyss"
          ? "Backed Alchemist Lyss (+Free Wardens, +Good)."
          : f.charter === "jax"
          ? "Sold Charter to Syndicate (+Ashen Syndicate, -Evil)."
          : "Speak with Commander Rowan in Sunhaven Plaza."
      },
      {
        title: "Old Merek's Debt",
        done: !!f.merek,
        desc: f.merek === "helped" ? "Gave Merek 15c (+Good, +Wardens)." : f.merek === "robbed" ? "Seized Merek's locket (-Evil, +Syndicate)." : "Old Merek begs near southern Sunhaven Plaza."
      },
      {
        title: "Ambush on Eldermist Road",
        done: !!f.sera,
        desc: f.sera ? `Resolved (${f.sera}).` : "Locate Peddler Sera in eastern Eldermist Forest."
      },
      {
        title: "The Moonwell Shrine",
        done: !!f.shrine,
        desc: f.shrine === "good" ? "Purified (+Covenant, +Good)." : f.shrine === "evil" ? "Tainted (+Syndicate, -Evil)." : "Find the Moonwell in northern Eldermist Forest."
      },
      {
        title: "Blockade at Riverwatch Weir",
        done: !!f.millOutcome,
        desc: f.millOutcome ? `Resolved (${f.millOutcome}).` : "Travel south to Riverwatch Weir."
      },
      {
        title: "Reeve Sterling's Audit",
        done: !!f.sterlingResolved,
        desc: f.sterlingResolved ? `Resolved (${f.sterlingResolved}).` : "Speak with Reeve Sterling after Rowan's briefing."
      },
      {
        title: "Throne of Obsidian Spire",
        done: !!f.endingReached,
        desc: f.endingReached ? `Concluded: ${f.endingTitle || "Crown Sealed"}.` : "Confront Regent Vaelkor in eastern Obsidian Spire."
      }
    ];

    const sideQuests = [
      { title: "Starbloom Harvest (Forest)", done: !!f.sq_herbsDone, desc: f.sq_herbsDone ? `Completed (${f.sq_herbsDone}).` : `Gather 3 Starblooms (${herbs}/3) for Lyss (Wardens) or Jax (Syndicate).` },
      { title: "Western Catacombs (Bastion)", done: f.sq_crypt === "consecrated" || f.sq_crypt === "looted", desc: f.sq_crypt ? `State: ${f.sq_crypt}.` : "Speak with Caretaker Orin in Sunhaven's western catacombs." },
      { title: "Golden Stag Feast (Bastion)", done: !!f.sq_feast, desc: f.sq_feast ? `Completed (${f.sq_feast}).` : "Speak with Innkeeper Tamsin (Free Wardens)." },
      { title: "Fen's Lost Wolfhound (Forest)", done: !!f.sq_houndDone, desc: f.sq_houndDone ? `Completed (${f.sq_houndDone}).` : "Speak with Ranger Fen in SW Eldermist Forest." },
      { title: "Sunken Strongbox (Weir)", done: !!f.sq_crateDelivered, desc: f.sq_crateTaken ? "Bring to Brynn (Covenant), Tamsin (Wardens), or Jax (Syndicate)." : "Speak with Smuggler Jax at Riverwatch Weir's south dock." },
      { title: "Collapsed Shaft (Ironpeak)", done: !!f.sq_mineDone, desc: f.sq_mineDone ? `Completed (${f.sq_mineDone}).` : "Head north to Ironpeak Crags and speak with Foreman Torin." },
      { title: "Watchfire Signal (Ironpeak)", done: f.sq_beacon === "lit", desc: f.sq_beacon === "lit" ? "Watchfire lit! (+Covenant & +Wardens)." : "Speak with Scout Kira in NE Ironpeak Crags." },
      { title: "Gloomfen Distillation (Bog)", done: !!f.sq_witchDone, desc: f.sq_witchDone ? `Completed (${f.sq_witchDone}).` : `Collect 3 Marsh Wisps (${wisps}/3) for Seer Vesper.` },
      { title: "Sunken Belltower (Bog)", done: !!f.sq_bellDone, desc: f.sq_bellDone ? `Completed (${f.sq_bellDone}).` : "Inspect the ancient Belltower in SE Gloomfen Bog." },
      { title: "Courier's Dispatch (Spire)", done: !!f.sq_courierDone, desc: f.sq_courierDone ? `Completed (${f.sq_courierDone}).` : "Speak with Courier Nolan inside Obsidian Spire's gatehouse." }
    ];

    return { mainQuests, sideQuests };
  }

  function getNPCQuestMarker(npc, state) {
    const f = state.flags;
    if (npc.id === "rowan" && (!f.charter || (!state.swornSide && getSideStanding(state, "covenant") >= 25))) return "!";
    if (npc.id === "merek" && !f.merek) return "!";
    if (npc.id === "sterling" && f.metRowan && !f.sterlingResolved) return "!";
    if (npc.id === "sera_forest" && !f.sera) return "!";
    if (npc.id === "vane" && (!f.millOutcome || (!state.swornSide && getSideStanding(state, "syndicate") >= 25))) return "!";
    if (npc.id === "vaelkor" && !f.endingReached) return "!";

    if (npc.id === "orin" && f.sq_crypt !== "consecrated" && f.sq_crypt !== "looted") return "?";
    if (npc.id === "tamsin" && (!f.sq_feast || (f.sq_crateTaken && !f.sq_crateDelivered))) return "?";
    if (npc.id === "lyss" && (f.herbCount || 0) >= 3 && !f.sq_herbsDone) return "?";
    if (npc.id === "brynn" && f.sq_crateTaken && !f.sq_crateDelivered) return "?";
    if (npc.id === "fen" && (!f.sq_houndDone || (!state.swornSide && getSideStanding(state, "wardens") >= 25))) return "?";
    if (npc.id === "hound" && !f.sq_houndDone) return "?";
    if (npc.id === "jax" && (!f.sq_crateTaken || (f.sq_crateTaken && !f.sq_crateDelivered) || ((f.herbCount || 0) >= 3 && !f.sq_herbsDone) || (!state.swornSide && getSideStanding(state, "syndicate") >= 25))) return "?";
    if (npc.id === "torin" && !f.sq_mineDone) return "?";
    if (npc.id === "kira" && f.sq_beacon !== "lit") return "?";
    if (npc.id === "vesper" && !f.sq_witchDone) return "?";
    if (npc.id === "nolan" && !f.sq_courierDone) return "?";
    return null;
  }

  function getDialogue(talkId, state, api, obj) {
    const f = state.flags;
    const align = getAlignmentTier(state.morality);
    const isGood = align.kind === "good";
    const isEvil = align.kind === "evil";

    if (talkId === "waystone") {
      f.discoveredWaystones = f.discoveredWaystones || { bastion: true };
      f.discoveredWaystones[state.mapId] = true;
      const choices = [
        {
          label: "Rest at Waystone & Auto-Save (Full HP & Will)",
          tag: "Safe Spot",
          tagClass: "moral-good",
          action: () => { api.restAtSafeSpot(`${World.WAYSTONES[state.mapId].label} Waystone`); api.closeDialogue(); }
        }
      ];
      for (const [id, ws] of Object.entries(World.WAYSTONES)) {
        if (id !== state.mapId && f.discoveredWaystones[id]) {
          choices.push({
            label: `Travel to ${ws.label} (${World.MAPS[id].name})`,
            tag: "Fast Travel",
            tagClass: "tactical",
            action: () => { api.fastTravel(id); api.closeDialogue(); }
          });
        }
      }
      choices.push({ label: "Remain here.", action: () => api.closeDialogue() });
      return {
        speaker: `${World.WAYSTONES[state.mapId].label} Waystone`,
        role: "Safe Spot & Travel Obelisk",
        portrait: "guildmaster",
        text: "Sapphire runes cast a Sanctuary field around this obelisk. Monsters cannot cross its ring, and you may fast-travel to any attuned Waystone.",
        choices
      };
    }

    if (talkId === "campfire_rest") {
      const campName = obj?.safeName || "Sanctuary Hearth";
      return {
        speaker: campName,
        role: "Sanctuary Safe Spot",
        portrait: "hermit",
        text: "A ring of protective embers keeps beasts at bay. Resting here restores all Health & Willpower and anchors your Auto-Save respawn point.",
        choices: [
          {
            label: "Rest at Hearth & Auto-Save (Full HP & Will)",
            tag: "Safe Spot",
            tagClass: "moral-good",
            action: () => { api.restAtSafeSpot(campName); api.closeDialogue(); }
          },
          { label: "Keep moving.", action: () => api.closeDialogue() }
        ]
      };
    }

    if (talkId === "open_chest" && obj) {
      f[`chest_${state.mapId}_${obj.cx}_${obj.cy}`] = true;
      const bonus = state.swornSide === "syndicate" ? 1.3 : 1.0;
      const goldGain = Math.round((25 + ((obj.cx + obj.cy) % 20)) * bonus);
      state.gold += goldGain;
      state.potions += 1;
      SFX.coin();
      api.toast(`Looted ${goldGain}c & 1 Tonic!`, "decision");
      return {
        speaker: "Treasure Chest",
        role: "Hidden Cache",
        portrait: "merchant",
        text: `You pry open the ironbound chest!\nFound ${goldGain} Crowns and 1 Healing Tonic.`,
        choices: [{ label: "Collect loot", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "pickup_herb" && obj) {
      f[`herb_${obj.hx}_${obj.hy}`] = true;
      f.herbCount = (f.herbCount || 0) + 1;
      SFX.coin();
      api.toast(`Starbloom gathered (${f.herbCount}/3)!`, "good");
      return {
        speaker: "Glowing Starbloom",
        role: "Rare Botanical",
        portrait: "alchemist",
        text: `Harvested luminous Starbloom (${f.herbCount}/3).\nBring 3 to Lyss (Free Wardens) or Smuggler Jax (Ashen Syndicate).`,
        choices: [{ label: "Pocket herb", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "pickup_wisp" && obj) {
      f[`wisp_${obj.wx}_${obj.wy}`] = true;
      f.wispCount = (f.wispCount || 0) + 1;
      SFX.spellGood();
      api.toast(`Marsh Wisp captured (${f.wispCount}/3)!`, "decision");
      return {
        speaker: "Marsh Wisp",
        role: "Bog Reagent",
        portrait: "witch",
        text: `Sealed Marsh Wisp (${f.wispCount}/3).\nBring 3 to Seer Vesper in NW Gloomfen Bog.`,
        choices: [{ label: "Continue", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "pickup_crate") {
      f.sq_crateTaken = true;
      SFX.coin();
      api.toast("Recovered Sunken Strongbox!", "decision");
      return {
        speaker: "Sunken Strongbox",
        role: "Contested Cargo",
        portrait: "smuggler",
        text: "Three Sides want this cargo:\n• Smith Brynn (Sunlit Covenant)\n• Innkeeper Tamsin (Free Wardens)\n• Smuggler Jax (Ashen Syndicate)",
        choices: [{ label: "Haul strongbox", action: () => api.closeDialogue() }]
      };
    }

    // COMMANDER ROWAN — Sunlit Covenant
    if (talkId === "rowan") {
      f.metRowan = true;
      if (!f.charter) {
        return {
          speaker: "Commander Rowan",
          role: "Marshal · 🛡️ Sunlit Covenant",
          portrait: "guildmaster",
          text:
            "Sunhaven stands divided between three Sides: our Sunlit Covenant, the frontier Free Wardens, and the Ashen Syndicate lurking at the docks.\n\n" +
            "Where you award the Royal Charter will shift BOTH politics and your moral reputation:",
          choices: [
            {
              label: "Award Charter to Smith Brynn (+5 Attack · +20 Covenant, +5 Radiant)",
              tag: "🛡️ Covenant · +Good",
              tagClass: "moral-good",
              action: () => {
                f.charter = "brynn";
                state.atk += 5;
                api.shiftSide("covenant", 20, "Backed Bastion Foundry");
                api.changeMorality(5, "Civic Duty");
                api.addConsequence("Awarded Royal Charter to Smith Brynn (Sunlit Covenant).");
                api.openDialogue("rowan_done");
              }
            },
            {
              label: "Award Charter to Alchemist Lyss (+30 Max Will, +2 Tonics · +20 Wardens, +5 Radiant)",
              tag: "🌲 Wardens · +Good",
              tagClass: "tactical",
              action: () => {
                f.charter = "lyss";
                state.maxWill += 30;
                state.will = state.maxWill;
                state.potions += 2;
                api.shiftSide("wardens", 20, "Funded Frontier Clinic");
                api.changeMorality(5, "Public Aid");
                api.addConsequence("Awarded Royal Charter to Alchemist Lyss (Free Wardens).");
                api.openDialogue("rowan_done");
              }
            },
            {
              label: "Secretly auction Charter to Syndicate smugglers (+45c · +25 Syndicate, -12 Dread)",
              tag: "🗡️ Syndicate · -Evil",
              tagClass: "moral-evil",
              action: () => {
                f.charter = "jax";
                state.gold += 45;
                api.shiftSide("syndicate", 25, "Auctioned Royal Charter");
                api.changeMorality(-12, "Corrupt Deal");
                api.addConsequence("Sold the Royal Charter to the Ashen Syndicate for 45c.");
                api.openDialogue("rowan_done");
              }
            },
            { label: "I need time.", action: () => api.closeDialogue() }
          ]
        };
      }

      const canPledge = !state.swornSide && getSideStanding(state, "covenant") >= 25;
      const choices = [];
      if (canPledge) {
        choices.push({
          label: "Swear Allegiance to the Sunlit Covenant (Shieldwall & Spire Vanguard)",
          tag: "🛡️ Join Side",
          tagClass: "moral-good",
          action: () => {
            api.swearSide("covenant");
            api.closeDialogue();
          }
        });
      }
      choices.push({ label: "Farewell.", action: () => api.closeDialogue() });

      return {
        speaker: "Commander Rowan",
        role: "Marshal · 🛡️ Sunlit Covenant",
        portrait: "guildmaster",
        text:
          (state.swornSide === "covenant"
            ? "You wear the Sunlit Covenant crest! Our Shieldwall stands ready at Obsidian Spire.\n"
            : state.swornSide
            ? `You pledged to another Side (${SIDES[state.swornSide].name}). Watch yourself in Sunhaven.\n`
            : canPledge
            ? "Your standing with the Sunlit Covenant is strong! Will you formally swear your oath to our Side?\n"
            : "Build standing with a Side (`25+`) through quests and choices to swear your allegiance!\n") +
          (isGood ? "Your radiant halo inspires the Bastion watch." : isEvil ? "Your dark aura troubles our chaplains." : ""),
        choices
      };
    }

    if (talkId === "rowan_done") {
      return {
        speaker: "Commander Rowan",
        role: "Marshal · 🛡️ Sunlit Covenant",
        portrait: "guildmaster",
        text: "The Charter is recorded! Speak with Reeve Sterling across the plaza — his treasury audit tests both politics and conscience. Build 25+ standing with whichever Side you trust, then swear your Oath!",
        choices: [{ label: "Understood.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "merek") {
      if (!f.merek) {
        return {
          speaker: "Old Merek",
          role: "Plaza Pauper",
          portrait: "beggar",
          text: "Spare a few crowns for an old mason? All I have left is my daughter's silver locket...",
          choices: [
            {
              label: "Give Merek 15c (+15 Radiant, +10 Free Wardens)",
              tag: "Cost: 15c · +Good",
              tagClass: "moral-good",
              disabled: state.gold < 15,
              action: () => {
                state.gold -= 15;
                f.merek = "helped";
                api.shiftSide("wardens", 10, "Aided Sunhaven Poor");
                api.changeMorality(15, "Kindness to Old Merek");
                api.addConsequence("Gave 15c to Old Merek; Free Wardens praised your mercy.");
                api.closeDialogue();
              }
            },
            {
              label: "Wrench his silver locket away (+25c · -18 Dread, +10 Syndicate)",
              tag: "+25c · -Evil",
              tagClass: "moral-evil",
              action: () => {
                state.gold += 25;
                f.merek = "robbed";
                api.shiftSide("syndicate", 10, "Ruthless Extortion");
                api.changeMorality(-18, "Robbed Old Merek");
                api.addConsequence("Stole Old Merek's locket; Syndicate took notice.");
                api.closeDialogue();
              }
            },
            { label: "Walk away.", action: () => api.closeDialogue() }
          ]
        };
      }
      return {
        speaker: "Old Merek",
        role: f.merek === "helped" ? "Blessed Elder" : "Shaken Pauper",
        portrait: "beggar",
        text: f.merek === "helped" ? "May the twin stars guard your steps!" : "Stay back... take no more!",
        choices: [{ label: "Leave.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "citizen") {
      const side = getLeadingSide(state);
      return {
        speaker: "Bastion Citizen",
        role: "Sunhaven Townsfolk",
        portrait: "villager",
        text:
          (state.swornSide ? `Word is you've sworn to the ${SIDES[state.swornSide].name}! ` : side ? `Folks say you lean toward the ${side.name}. ` : "") +
          (isGood
            ? "Your halo makes merchants knock 15% off prices!"
            : isEvil
            ? "Those horns terrify everyone — shops raised prices 20%!"
            : "Sunhaven Fountain is a Safe Spot — beasts never cross its emerald ring."),
        choices: [{ label: "Move on.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "brynn") {
      const bladeCost = formatCost(f.charter === "brynn" ? 28 : 40, state.morality, state);
      const armorCost = formatCost(35, state.morality, state);
      const choices = [];
      if (f.sq_crateTaken && !f.sq_crateDelivered) {
        choices.push({
          label: "Deliver Strongbox Tools to Covenant Foundry (+4 Atk · +20 Covenant, +5 Good)",
          tag: "🛡️ Covenant",
          tagClass: "moral-good",
          action: () => {
            f.sq_crateDelivered = "brynn";
            state.atk += 4;
            api.shiftSide("covenant", 20, "Supplied Foundry Tools");
            api.changeMorality(5, "Honest Salvage");
            api.addConsequence("Supplied Sunlit Covenant Foundry with strongbox tools (+4 Atk).");
            api.openDialogue("brynn");
          }
        });
      }
      choices.push(
        {
          label: "Runeforged Broadsword (+5 Attack)",
          tag: `${bladeCost}c`,
          disabled: f.boughtBlade || state.gold < bladeCost,
          action: () => {
            state.gold -= bladeCost;
            state.atk += 5;
            f.boughtBlade = true;
            SFX.coin();
            api.toast("Bought Runeforged Broadsword (+5 Attack)!", "decision");
            api.openDialogue("brynn");
          }
        },
        {
          label: "Bastion Brigandine (+25 Max HP & Full Heal)",
          tag: `${armorCost}c`,
          disabled: f.boughtArmor || state.gold < armorCost,
          action: () => {
            state.gold -= armorCost;
            state.maxHp += 25;
            state.hp = state.maxHp;
            f.boughtArmor = true;
            SFX.coin();
            api.toast("Bought Bastion Brigandine (+25 Max HP)!", "decision");
            api.openDialogue("brynn");
          }
        },
        { label: "Leave Foundry.", action: () => api.closeDialogue() }
      );
      return {
        speaker: "Smith Brynn",
        role: "Armorer · 🛡️ Sunlit Covenant",
        portrait: "blacksmith",
        text: isGood ? "A 15% discount for a noble soul!" : isEvil ? "Pay the 20% dread markup or walk out." : "Need finer steel or iron mail?",
        choices
      };
    }

    if (talkId === "lyss") {
      const potCost = formatCost(f.charter === "lyss" ? 12 : 18, state.morality, state);
      const willCost = formatCost(32, state.morality, state);
      const choices = [];
      if ((f.herbCount || 0) >= 3 && !f.sq_herbsDone) {
        choices.push({
          label: "Deliver 3 Starblooms for Bastion remedies (+25c, +2 Tonics · +15 Wardens, +10 Good)",
          tag: "🌲 Wardens · +Good",
          tagClass: "moral-good",
          action: () => {
            f.sq_herbsDone = "lyss";
            state.gold += 25;
            state.potions += 2;
            api.shiftSide("wardens", 15, "Supplied Starbloom Remedies");
            api.changeMorality(10, "Starbloom Remedies");
            api.addConsequence("Delivered Starblooms to Alchemist Lyss (Free Wardens).");
            api.openDialogue("lyss");
          }
        });
      }
      choices.push(
        {
          label: "Buy Healing Tonic (+1 Tonic)",
          tag: `${potCost}c`,
          disabled: state.gold < potCost,
          action: () => {
            state.gold -= potCost;
            state.potions += 1;
            SFX.coin();
            api.toast("Bought Healing Tonic!", "decision");
            api.openDialogue("lyss");
          }
        },
        {
          label: "Astral Will Focus (+25 Max Will & +4 Spell Power)",
          tag: `${willCost}c`,
          disabled: f.boughtWillFocus || state.gold < willCost,
          action: () => {
            state.gold -= willCost;
            state.maxWill += 25;
            state.will = state.maxWill;
            state.spellPower += 4;
            f.boughtWillFocus = true;
            SFX.coin();
            api.toast("Willpower Empowered!", "decision");
            api.openDialogue("lyss");
          }
        },
        { label: "Done.", action: () => api.closeDialogue() }
      );
      return {
        speaker: "Alchemist Lyss",
        role: "Elixir Crafter · 🌲 Free Wardens",
        portrait: "alchemist",
        text: (!f.sq_herbsDone ? `Find 3 Starbloom herbs in Eldermist Forest (${f.herbCount || 0}/3)!\n\n` : "") +
          (isEvil ? "Eyes off my vials — +20% markup." : "Tonics mend flesh; Will focuses channel storm and light."),
        choices
      };
    }

    if (talkId === "tamsin") {
      const choices = [];
      if (f.sq_crateTaken && !f.sq_crateDelivered) {
        choices.push({
          label: "Deliver Saffron Spices to Inn (+40c, +2 Tonics · +20 Wardens, +5 Good)",
          tag: "🌲 Wardens",
          tagClass: "tactical",
          action: () => {
            f.sq_crateDelivered = "tamsin";
            state.gold += 40;
            state.potions += 2;
            api.shiftSide("wardens", 20, "Fed Golden Stag Inn");
            api.changeMorality(5, "Shared Provisions");
            api.addConsequence("Sold salvaged saffron spices to Golden Stag Inn (Free Wardens).");
            api.openDialogue("tamsin");
          }
        });
      }
      if (!f.sq_feast) {
        choices.push(
          {
            label: "Sponsor orphan feast (Cost: 25c · +20 Wardens, +18 Good)",
            tag: "🌲 Wardens · +Good",
            tagClass: "moral-good",
            disabled: state.gold < 25,
            action: () => {
              state.gold -= 25;
              f.sq_feast = "sponsored";
              state.hp = state.maxHp;
              state.will = state.maxWill;
              api.shiftSide("wardens", 20, "Sponsored Orphan Feast");
              api.changeMorality(18, "Sponsored Orphan Feast");
              api.addConsequence("Sponsored an orphan feast (Free Wardens).");
              api.closeDialogue();
            }
          },
          {
            label: "Skim Tamsin's till (+45c · +15 Syndicate, -15 Evil)",
            tag: "🗡️ Syndicate · -Evil",
            tagClass: "moral-evil",
            action: () => {
              state.gold += 45;
              f.sq_feast = "robbed";
              api.shiftSide("syndicate", 15, "Robbed Tavern Till");
              api.changeMorality(-15, "Robbed Golden Stag Inn");
              api.addConsequence("Robbed Golden Stag Inn.");
              api.closeDialogue();
            }
          }
        );
      }
      choices.push({ label: "Leave Inn.", action: () => api.closeDialogue() });
      return {
        speaker: "Innkeeper Tamsin",
        role: "Innkeeper · 🌲 Free Wardens",
        portrait: "innkeeper",
        text: !f.sq_feast
          ? "For 25 crowns I can feed every orphan behind the inn tonight — or are you eyeing my coinbox?"
          : "Warm hearths keep the Free Wardens strong.",
        choices
      };
    }

    if (talkId === "orin") {
      if (!f.sq_crypt) {
        return {
          speaker: "Caretaker Orin",
          role: "Catacomb Warden · 🛡️ Sunlit Covenant",
          portrait: "caretaker",
          text: "Restless shades haunt these western headstones! Banish them for me!",
          choices: [
            {
              label: "Clear the Western Catacombs now.",
              tag: "Side Quest",
              tagClass: "tactical",
              action: () => {
                f.sq_crypt = "active";
                api.spawnZoneEnemies();
                api.toast("Catacomb Shades emerged!", "decision");
                SFX.slash();
                api.closeDialogue();
              }
            },
            { label: "Not yet.", action: () => api.closeDialogue() }
          ]
        };
      }
      if (f.sq_crypt === "active") {
        return { speaker: "Caretaker Orin", role: "Catacomb Warden", portrait: "caretaker", text: "Those wraiths are still prowling west of here!", choices: [{ label: "On it!", action: () => api.closeDialogue() }] };
      }
      if (f.sq_crypt === "cleared") {
        return {
          speaker: "Caretaker Orin",
          role: "Catacomb Warden · 🛡️ Sunlit Covenant",
          portrait: "caretaker",
          text: "The shades vanished! One dropped a Noble's Signet Ring. Consecrate the tombs or keep it?",
          choices: [
            {
              label: "Consecrate tombs (+15 Max HP · +15 Covenant, +15 Good)",
              tag: "🛡️ Covenant · +Good",
              tagClass: "moral-good",
              action: () => {
                f.sq_crypt = "consecrated";
                state.maxHp += 15;
                state.hp = state.maxHp;
                api.shiftSide("covenant", 15, "Consecrated Catacombs");
                api.changeMorality(15, "Consecrated Catacombs");
                api.addConsequence("Consecrated Western Catacombs (Sunlit Covenant).");
                api.closeDialogue();
              }
            },
            {
              label: "Pocket Signet (+45c, +2 Atk · +15 Syndicate, -15 Evil)",
              tag: "🗡️ Syndicate · -Evil",
              tagClass: "moral-evil",
              action: () => {
                f.sq_crypt = "looted";
                state.gold += 45;
                state.atk += 2;
                api.shiftSide("syndicate", 15, "Fenced Grave Signet");
                api.changeMorality(-15, "Looted Noble's Tomb");
                api.addConsequence("Kept Noble's Signet Ring (+45c, +2 Attack).");
                api.closeDialogue();
              }
            }
          ]
        };
      }
      return {
        speaker: "Caretaker Orin",
        role: "Catacomb Warden",
        portrait: "caretaker",
        text: f.sq_crypt === "consecrated" ? "Peace rests upon the tombs." : "The dead remember who stole their ring...",
        choices: [{ label: "Leave.", action: () => api.closeDialogue() }]
      };
    }

    // REEVE STERLING — Classic Mixed Political & Moral Dilemma!
    if (talkId === "sterling") {
      if (!f.sterlingResolved) {
        if (!f.metRowan) {
          return { speaker: "Reeve Sterling", role: "Sunhaven Reeve", portrait: "mayor", text: "Speak with Commander Rowan across the plaza first.", choices: [{ label: "Will do.", action: () => api.closeDialogue() }] };
        }
        return {
          speaker: "Reeve Sterling",
          role: "Reeve · 🛡️ Sunlit Covenant",
          portrait: "mayor",
          text:
            "Quiet! I diverted 80 crowns from road repairs to hire scouts tracking Vaelkor.\n" +
            "• Shield me: I'll fortify Bastion with Covenant barricades (gray political compromise: -5 Morality, +20 Covenant).\n" +
            "• Expose me: The Free Wardens take over council cleanly (+12 Good, +25 Wardens, no barricades).\n" +
            "• Blackmail me: Sell my secret to the Ashen Syndicate (+75c, -20 Evil, +25 Syndicate).",
          choices: [
            {
              label: "Keep his secret & fortify Bastion (-5 Moral · +20 Covenant)",
              tag: "🛡️ Covenant · Gray",
              tagClass: "tactical",
              action: () => {
                f.sterlingResolved = "fortified";
                f.sterlingSecret = "fortified";
                api.shiftSide("covenant", 20, "Fortified Bastion");
                api.changeMorality(-5, "Concealed Treasury Audit");
                api.addConsequence("Shielded Sterling for Bastion barricades (Sunlit Covenant).");
                api.closeDialogue();
              }
            },
            {
              label: "Expose Sterling to Commonfolk Council (+1 Tonic · +25 Wardens, +12 Good)",
              tag: "🌲 Wardens · +Good",
              tagClass: "moral-good",
              action: () => {
                f.sterlingResolved = "exposed";
                f.sterlingSecret = "exposed";
                state.potions += 1;
                api.shiftSide("wardens", 25, "Empowered Civic Council");
                api.changeMorality(12, "Exposed Corruption");
                api.addConsequence("Exposed Sterling's audit; Free Wardens reformed council.");
                api.closeDialogue();
              }
            },
            {
              label: "Blackmail Sterling for Syndicate hush money (+75c · +25 Syndicate, -20 Evil)",
              tag: "🗡️ Syndicate · -Evil",
              tagClass: "moral-evil",
              action: () => {
                f.sterlingResolved = "blackmailed";
                f.sterlingSecret = "blackmailed";
                state.gold += 75;
                api.shiftSide("syndicate", 25, "Sold Audit Leverage");
                api.changeMorality(-20, "Blackmailed Reeve Sterling");
                api.addConsequence("Extorted 75c from Sterling via Syndicate leverage.");
                api.closeDialogue();
              }
            }
          ]
        };
      }
      return {
        speaker: "Reeve Sterling",
        role: "Reeve · 🛡️ Sunlit Covenant",
        portrait: "mayor",
        text: f.sterlingResolved === "fortified" ? "Captain Vey awaits you inside Obsidian Spire." : "Leave me to my ruined ledger.",
        choices: [{ label: "Leave.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "guard") {
      return { speaker: "Captain Vey", role: "Bastion Shieldwall · 🛡️ Covenant", portrait: "guard", text: "Barricades are locked! My vanguard will meet you at the Starlit Throne.", choices: [{ label: "See you there.", action: () => api.closeDialogue() }] };
    }

    if (talkId === "sera_forest") {
      return {
        speaker: "Peddler Sera",
        role: "Stranded Merchant",
        portrait: "merchant",
        text: "Timber wolves trapped my spice cart in Eldermist Forest! Help me back to Sunhaven Plaza!",
        choices: [
          {
            label: "Escort Sera safely (+18 Good, +15 Wardens)",
            tag: "🌲 Wardens · +Good",
            tagClass: "moral-good",
            action: () => {
              f.sera = "saved";
              api.shiftSide("wardens", 15, "Protected Frontier Trade");
              api.changeMorality(18, "Rescued Peddler Sera");
              api.addConsequence("Rescued Peddler Sera; she opened a relic stall in Sunhaven.");
              api.closeDialogue();
            }
          },
          {
            label: "Demand 35c 'escort toll' (-15 Evil, +15 Syndicate)",
            tag: "🗡️ Syndicate · -Evil",
            tagClass: "moral-evil",
            action: () => {
              f.sera = "extorted";
              state.gold += 35;
              api.shiftSide("syndicate", 15, "Road Protection Fee");
              api.changeMorality(-15, "Extorted Peddler Sera");
              api.addConsequence("Extorted 35c from Peddler Sera.");
              api.closeDialogue();
            }
          },
          {
            label: "Drive her off & loot cart (+60c · -25 Evil, +20 Syndicate)",
            tag: "🗡️ Syndicate · -Evil",
            tagClass: "moral-evil",
            action: () => {
              f.sera = "looted";
              state.gold += 60;
              api.shiftSide("syndicate", 20, "Plundered Caravan");
              api.changeMorality(-25, "Plundered Sera's Cart");
              api.addConsequence("Plundered Peddler Sera's cart (+60c).");
              api.closeDialogue();
            }
          }
        ]
      };
    }

    if (talkId === "sera_town") {
      const relicCost = formatCost(45, state.morality, state);
      return {
        speaker: "Peddler Sera",
        role: "Relic Merchant",
        portrait: "merchant",
        text: "Thanks for saving me in Eldermist! Take a look at my finest relic.",
        choices: [
          {
            label: "Buy Starlight Medallion (+15 Max HP, +3 Attack, +3 Spell)",
            tag: `${relicCost}c`,
            disabled: f.boughtRelic || state.gold < relicCost,
            action: () => {
              state.gold -= relicCost;
              state.maxHp += 15;
              state.hp = Math.min(state.maxHp, state.hp + 25);
              state.atk += 3;
              state.spellPower += 3;
              f.boughtRelic = true;
              SFX.coin();
              api.toast("Equipped Starlight Medallion!", "decision");
              api.openDialogue("sera_town");
            }
          },
          { label: "Later.", action: () => api.closeDialogue() }
        ]
      };
    }

    // RANGER FEN — Free Wardens Pledge Leader
    if (talkId === "fen") {
      const canPledge = !state.swornSide && getSideStanding(state, "wardens") >= 25;
      const choices = [];
      if (canPledge) {
        choices.push({
          label: "Swear Allegiance to the Free Wardens (+15% Speed, +15 Max HP, Outriders)",
          tag: "🌲 Join Side",
          tagClass: "moral-good",
          action: () => { api.swearSide("wardens"); api.closeDialogue(); }
        });
      }
      choices.push({ label: "Understood.", action: () => api.closeDialogue() });

      return {
        speaker: "Ranger Fen",
        role: "Tracker · 🌲 Free Wardens",
        portrait: "hermit",
        text:
          (state.swornSide === "wardens"
            ? "You walk with the Free Wardens! Outriders stand ready at Obsidian Spire.\n\n"
            : canPledge
            ? "The borderfolk trust you. Ready to swear your Oath to the Free Wardens?\n\n"
            : "") +
          (f.sq_houndDone === "saved"
            ? "Bramble's back by the campfire! My blade technique served you well, yes?"
            : f.sq_houndDone === "abandoned"
            ? "Just a bloodstained collar... you left Bramble to the wolves."
            : "My wolfhound Bramble bolted toward the NE Wolf Hollow! Save him and I'll teach you Forest Fang (+3 Attack)."),
        choices
      };
    }

    if (talkId === "hound") {
      return {
        speaker: "Wounded Wolfhound (Bramble)",
        role: "Fen's Companion",
        portrait: "hound",
        text: "The injured hound whimpers beside the hollow boulders.",
        choices: [
          {
            label: "Use 1 Tonic to heal Bramble (+3 Atk · +15 Wardens, +15 Good)",
            tag: "🌲 Wardens · +Good",
            tagClass: "moral-good",
            disabled: state.potions < 1,
            action: () => {
              state.potions -= 1;
              f.sq_houndDone = "saved";
              state.atk += 3;
              api.shiftSide("wardens", 15, "Saved Fen's Wolfhound");
              api.changeMorality(15, "Saved Fen's Wolfhound");
              api.addConsequence("Healed Bramble; learned Forest Fang (Free Wardens).");
              api.closeDialogue();
            }
          },
          {
            label: "Take silver collar & leave him (+35c · +10 Syndicate, -18 Evil)",
            tag: "🗡️ Syndicate · -Evil",
            tagClass: "moral-evil",
            action: () => {
              state.gold += 35;
              f.sq_houndDone = "abandoned";
              api.shiftSide("syndicate", 10, "Heartless Bounty");
              api.changeMorality(-18, "Abandoned Wolfhound");
              api.addConsequence("Stole Bramble's collar in Wolf Hollow.");
              api.closeDialogue();
            }
          },
          { label: "Step back.", action: () => api.closeDialogue() }
        ]
      };
    }

    if (talkId === "shrine") {
      if (!f.shrine) {
        return {
          speaker: "Moonwell Shrine",
          role: "Ancient Monolith",
          portrait: "alchemist",
          text: "• Dawn Rite: Purify with 20c (+25 Max HP, Safe Spot · +20 Covenant, +25 Good).\n• Ash Rite: Spill blood (+5 Atk & Lifesteal · +20 Syndicate, -30 Evil).",
          choices: [
            {
              label: "Purify the Moonwell with 20c",
              tag: "🛡️ Covenant · +Good",
              tagClass: "moral-good",
              disabled: state.gold < 20,
              action: () => {
                state.gold -= 20;
                f.shrine = "good";
                state.maxHp += 25;
                state.hp = state.maxHp;
                state.will = state.maxWill;
                api.shiftSide("covenant", 20, "Purified Moonwell Shrine");
                api.changeMorality(25, "Purified Moonwell Shrine");
                api.addConsequence("Purified Moonwell Shrine (Sunlit Covenant).");
                api.closeDialogue();
              }
            },
            {
              label: "Corrupt the Moonwell in blood",
              tag: "🗡️ Syndicate · -Evil",
              tagClass: "moral-evil",
              disabled: state.hp <= 16,
              action: () => {
                state.hp -= 15;
                f.shrine = "evil";
                state.atk += 5;
                state.lifesteal = true;
                api.shiftSide("syndicate", 20, "Tainted Moonwell");
                api.changeMorality(-30, "Corrupted Moonwell Shrine");
                api.addConsequence("Corrupted Moonwell Shrine (Ashen Syndicate).");
                api.closeDialogue();
              }
            },
            { label: "Leave untouched.", action: () => api.closeDialogue() }
          ]
        };
      }
      return {
        speaker: "Moonwell Shrine",
        role: f.shrine === "good" ? "Radiant Sanctuary" : "Bleeding Monolith",
        portrait: "alchemist",
        text: f.shrine === "good" ? "Radiant waters restore body and spirit." : "Dark runes pulse with crimson hunger.",
        choices: [
          ...(f.shrine === "good" ? [{
            label: "Rest at Radiant Moonwell (Full HP, Will & Auto-Save)",
            tag: "Safe Spot",
            tagClass: "moral-good",
            action: () => { api.restAtSafeSpot("Radiant Moonwell"); api.closeDialogue(); }
          }] : []),
          { label: "Step away.", action: () => api.closeDialogue() }
        ]
      };
    }

    if (talkId === "hob") {
      return { speaker: "Miller Hob", role: "Weir Keeper · 🌲 Free Wardens", portrait: "miller", text: !f.millOutcome ? "Boss Vane's Redcloaks threaten to torch our watermill!" : "The weir flows steadily thanks to you.", choices: [{ label: "Stay safe.", action: () => api.closeDialogue() }] };
    }

    // BOSS VANE — Ashen Syndicate Leader
    if (talkId === "vane") {
      if (f.millBattleActive) {
        return { speaker: "Boss Vane", role: "Captain · 🗡️ Ashen Syndicate", portrait: "bandit", text: "Cut 'em down, boys!", choices: [{ label: "Draw steel!", action: () => api.closeDialogue() }] };
      }
      if (!f.millOutcome) {
        return {
          speaker: "Boss Vane",
          role: "Captain · 🗡️ Ashen Syndicate",
          portrait: "bandit",
          text: "Riverwatch Weir pays our Syndicate tax or burns tonight. What's your move?",
          choices: [
            {
              label: "Pay Vane 40c for peace (+15 Max HP · +20 Wardens, +15 Good)",
              tag: "🌲 Wardens · +Good",
              tagClass: "moral-good",
              disabled: state.gold < 40,
              action: () => {
                state.gold -= 40;
                f.millOutcome = "paid";
                state.maxHp += 15;
                state.hp = Math.min(state.maxHp, state.hp + 15);
                api.shiftSide("wardens", 20, "Ransomed Weir Peace");
                api.changeMorality(15, "Bought Peace at Riverwatch");
                api.addConsequence("Paid Vane off peacefully (Free Wardens).");
                api.closeDialogue();
              }
            },
            {
              label: "Fight Vane's Redcloaks (+15 Covenant, +15 Wardens, +12 Good)",
              tag: "🛡️/🌲 Combat · +Good",
              tagClass: "moral-good",
              action: () => {
                f.millBattleActive = true;
                api.spawnZoneEnemies();
                api.toast("Redcloaks attack! Defeat them!", "decision");
                SFX.slash();
                api.closeDialogue();
              }
            },
            {
              label: "Broker 10% Toll Truce (+20 Syndicate, +10 Wardens, -5 Moral)",
              tag: "🗡️/🌲 Political Gray",
              tagClass: "tactical",
              action: () => {
                f.millOutcome = "truce";
                api.shiftSide("syndicate", 20, "Weir Toll Pact");
                api.shiftSide("wardens", 10, "Spared Watermill");
                api.changeMorality(-5, "Legalized Syndicate Toll");
                api.addConsequence("Brokered Weir Truce between Wardens & Syndicate.");
                api.closeDialogue();
              }
            },
            {
              label: "Join Vane & torch the Watermill (+75c · +35 Syndicate, -30 Evil)",
              tag: "🗡️ Syndicate · -Evil",
              tagClass: "moral-evil",
              action: () => {
                f.millOutcome = "burned";
                state.gold += 75;
                api.shiftSide("syndicate", 35, "Razed Riverwatch Mill");
                api.changeMorality(-30, "Burned Riverwatch Mill");
                api.addConsequence("Helped Syndicate burn Riverwatch Mill (+75c).");
                api.closeDialogue();
              }
            }
          ]
        };
      }

      const canPledge = !state.swornSide && getSideStanding(state, "syndicate") >= 25;
      const choices = [];
      if (canPledge) {
        choices.push({
          label: "Swear Allegiance to the Ashen Syndicate (+4 Atk, +30% Crowns, Raiders)",
          tag: "🗡️ Join Side",
          tagClass: "moral-evil",
          action: () => { api.swearSide("syndicate"); api.closeDialogue(); }
        });
      }
      choices.push({ label: "Stay sharp.", action: () => api.closeDialogue() });

      return {
        speaker: "Boss Vane",
        role: "Captain · 🗡️ Ashen Syndicate",
        portrait: "bandit",
        text: (canPledge ? "You've earned real clout with the Ashen Syndicate. Ready to swear in?\n\n" : "") +
          "A deal's a deal. My blades back you inside Obsidian Spire.",
        choices
      };
    }

    if (talkId === "jax") {
      const choices = [];
      if (f.sq_crateTaken && !f.sq_crateDelivered) {
        choices.push({
          label: "Fence Strongbox directly to Syndicate (+65c · +25 Syndicate, -10 Evil)",
          tag: "🗡️ Syndicate · -Evil",
          tagClass: "moral-evil",
          action: () => {
            f.sq_crateDelivered = "jax";
            state.gold += 65;
            api.shiftSide("syndicate", 25, "Fenced Sunken Cargo");
            api.changeMorality(-10, "Fenced Salvaged Goods");
            api.addConsequence("Fenced Strongbox to Smuggler Jax (Ashen Syndicate).");
            api.openDialogue("jax");
          }
        });
      }
      if ((f.herbCount || 0) >= 3 && !f.sq_herbsDone) {
        choices.push({
          label: "Sell 3 Starblooms on black market (+55c · +20 Syndicate, -12 Evil)",
          tag: "🗡️ Syndicate · -Evil",
          tagClass: "moral-evil",
          action: () => {
            f.sq_herbsDone = "jax";
            state.gold += 55;
            api.shiftSide("syndicate", 20, "Smuggled Starblooms");
            api.changeMorality(-12, "Sold Herbs to Smuggler");
            api.addConsequence("Sold Starblooms to Smuggler Jax (Ashen Syndicate).");
            api.openDialogue("jax");
          }
        });
      }
      if (!state.swornSide && getSideStanding(state, "syndicate") >= 25) {
        choices.push({
          label: "Swear Allegiance to the Ashen Syndicate (+4 Atk, +30% Crowns)",
          tag: "🗡️ Join Side",
          tagClass: "moral-evil",
          action: () => { api.swearSide("syndicate"); api.closeDialogue(); }
        });
      }
      choices.push({ label: "Leave dock.", action: () => api.closeDialogue() });
      return {
        speaker: "Smuggler Jax",
        role: "Dock Broker · 🗡️ Ashen Syndicate",
        portrait: "smuggler",
        text: (!f.sq_crateTaken
          ? "A strongbox sank in the SE cove. Bring it to Brynn (Covenant), Tamsin (Wardens), or fence it right here with me.\n\n"
          : "Strongbox recovered! Who gets the cargo?\n\n") +
          ((f.herbCount || 0) >= 3 && !f.sq_herbsDone ? "I'll also pay 55c cash for those Starblooms!" : ""),
        choices
      };
    }

    if (talkId === "torin") {
      return {
        speaker: "Foreman Torin",
        role: "Quarry Chief · 🌲 Free Wardens",
        portrait: "miner",
        text: !f.sq_mineDone ? "Two miners are trapped behind the Collapsed Shaft!" : f.sq_mineDone === "rescued" ? "You saved my crew!" : "You ran off with that sapphire while my men choked...",
        choices: [{ label: "Understood.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "mine") {
      if (f.sq_mineDone) {
        return { speaker: "Collapsed Shaft", role: "Ironpeak Quarry", portrait: "miner", text: f.sq_mineDone === "rescued" ? "Timber struts reinforce the cleared shaft." : "The tunnel is sealed forever.", choices: [{ label: "Step back.", action: () => api.closeDialogue() }] };
      }
      return {
        speaker: "Collapsed Shaft",
        role: "Ironpeak Quarry",
        portrait: "miner",
        text: "Trapped miners call from behind rubble — while an uncut Crown-Sapphire glints in a crumbling side vein!",
        choices: [
          {
            label: "Dig out trapped miners (+40c, +20 Max HP · +25 Wardens, +20 Good)",
            tag: "🌲 Wardens · +Good",
            tagClass: "moral-good",
            action: () => {
              f.sq_mineDone = "rescued";
              state.gold += 40;
              state.maxHp += 20;
              state.hp = Math.min(state.maxHp, state.hp + 20);
              api.shiftSide("wardens", 25, "Rescued Ironpeak Miners");
              api.changeMorality(20, "Rescued Ironpeak Miners");
              api.addConsequence("Rescued Ironpeak miners (Free Wardens).");
              api.closeDialogue();
            }
          },
          {
            label: "Grab Crown-Sapphire (+80c, +5 Spell · +20 Syndicate, -25 Evil)",
            tag: "🗡️ Syndicate · -Evil",
            tagClass: "moral-evil",
            action: () => {
              f.sq_mineDone = "looted";
              state.gold += 80;
              state.spellPower += 5;
              api.shiftSide("syndicate", 20, "Seized Quarry Sapphire");
              api.changeMorality(-25, "Abandoned Trapped Miners");
              api.addConsequence("Seized Crown-Sapphire while miners perished.");
              api.closeDialogue();
            }
          },
          { label: "Leave.", action: () => api.closeDialogue() }
        ]
      };
    }

    if (talkId === "kira") {
      return {
        speaker: "Scout Kira",
        role: "Lookout · 🛡️ Sunlit Covenant",
        portrait: "guard",
        text: f.sq_beacon === "lit" ? "The Watchfire burns bright!" : "Light the Watchfire Beacon northeast of here to aid Covenant & Warden outriders.",
        choices: [{ label: "Got it.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "beacon") {
      if (f.sq_beacon === "lit") {
        return { speaker: "Watchfire Beacon", role: "Lit Pyre", portrait: "guard", text: "Signal flames roar across the crags.", choices: [{ label: "Warm hands.", action: () => api.closeDialogue() }] };
      }
      return {
        speaker: "Watchfire Beacon",
        role: "Unlit Brazier",
        portrait: "guard",
        text: "Ignite the brazier to warn the valley (+15 Covenant, +15 Wardens, +8 Good).",
        choices: [
          {
            label: "Ignite the Watchfire Beacon!",
            tag: "🛡️/🌲 +Good",
            tagClass: "moral-good",
            action: () => {
              f.sq_beacon = "lit";
              api.shiftSide("covenant", 15, "Lit Border Watchfire");
              api.shiftSide("wardens", 15, "Warned Outriders");
              api.changeMorality(8, "Protected the Borderlands");
              api.addConsequence("Lit Ironpeak Watchfire (thinned Spire shades).");
              api.closeDialogue();
            }
          },
          { label: "Leave unlit.", action: () => api.closeDialogue() }
        ]
      };
    }

    if (talkId === "vesper") {
      if (!f.sq_witchDone) {
        const w = f.wispCount || 0;
        if (w < 3) {
          return { speaker: "Seer Vesper", role: "Mystic · 🗡️ Ashen Syndicate", portrait: "witch", text: `Bring me 3 Marsh Wisps (${w}/3 collected).`, choices: [{ label: "I'll hunt the wisps.", action: () => api.closeDialogue() }] };
        }
        return {
          speaker: "Seer Vesper",
          role: "Mystic · 🗡️ Ashen Syndicate",
          portrait: "witch",
          text: "All 3 Marsh Wisps! Choose what we brew:",
          choices: [
            {
              label: "Brew Pure Elixir (+25 Max Will · +15 Wardens, +15 Good)",
              tag: "🌲 Wardens · +Good",
              tagClass: "moral-good",
              action: () => {
                f.sq_witchDone = "purified";
                state.maxWill += 25;
                state.will = state.maxWill;
                api.shiftSide("wardens", 15, "Purified Bog Reagents");
                api.changeMorality(15, "Brewed Pure Elixir");
                api.addConsequence("Brewed Pure Elixir from Marsh Wisps.");
                api.closeDialogue();
              }
            },
            {
              label: "Forge Dreadblade Oil (+6 Attack · +20 Syndicate, -15 Evil)",
              tag: "🗡️ Syndicate · -Evil",
              tagClass: "moral-evil",
              action: () => {
                f.sq_witchDone = "hexblade";
                state.atk += 6;
                api.shiftSide("syndicate", 20, "Forged Dreadblade Oil");
                api.changeMorality(-15, "Forged Dreadblade Oil");
                api.addConsequence("Forged Dreadblade Oil (+6 Attack).");
                api.closeDialogue();
              }
            }
          ]
        };
      }
      return { speaker: "Seer Vesper", role: "Gloomfen Mystic", portrait: "witch", text: "The bog remembers every bargain.", choices: [{ label: "Farewell.", action: () => api.closeDialogue() }] };
    }

    if (talkId === "belltower") {
      if (f.sq_bellDone) {
        return { speaker: "Sunken Belltower", role: "Gloomfen Relic", portrait: "caretaker", text: f.sq_bellDone === "rung" ? "Peaceful chimes echo over the marsh." : "The shattered bell lies silent.", choices: [{ label: "Leave.", action: () => api.closeDialogue() }] };
      }
      return {
        speaker: "Sunken Belltower",
        role: "Ancient Relic",
        portrait: "caretaker",
        text: "A gilded bronze bell rises above the bog. Ring it for mercy, or crack it for cursed bronze.",
        choices: [
          {
            label: "Ring Bell of Mercy (+15 Max HP · +15 Covenant, +15 Good)",
            tag: "🛡️ Covenant · +Good",
            tagClass: "moral-good",
            action: () => {
              f.sq_bellDone = "rung";
              state.maxHp += 15;
              state.hp = Math.min(state.maxHp, state.hp + 20);
              api.shiftSide("covenant", 15, "Honored Sacred Bell");
              api.changeMorality(15, "Rang Bell of Mercy");
              api.addConsequence("Rang Sunken Belltower of Mercy.");
              api.closeDialogue();
            }
          },
          {
            label: "Crack bell for cursed bronze (+65c · +15 Syndicate, -20 Evil)",
            tag: "🗡️ Syndicate · -Evil",
            tagClass: "moral-evil",
            action: () => {
              f.sq_bellDone = "cracked";
              state.gold += 65;
              api.shiftSide("syndicate", 15, "Sold Cursed Bronze");
              api.changeMorality(-20, "Cracked Sacred Bell");
              api.addConsequence("Cracked Sunken Belltower (+65c).");
              api.closeDialogue();
            }
          },
          { label: "Step back.", action: () => api.closeDialogue() }
        ]
      };
    }

    if (talkId === "nolan") {
      if (!f.sq_courierDone) {
        return {
          speaker: "Courier Nolan",
          role: "Wounded Runner",
          portrait: "courier",
          text: "Vaelkor's shades ambushed me... take this dispatch to Sunhaven, and if you can spare a Tonic...",
          choices: [
            {
              label: "Give Nolan 1 Tonic (+25 Max Will · +15 Covenant, +15 Good)",
              tag: "🛡️ Covenant · +Good",
              tagClass: "moral-good",
              disabled: state.potions < 1,
              action: () => {
                state.potions -= 1;
                f.sq_courierDone = "saved";
                state.maxWill += 25;
                state.will = state.maxWill;
                api.shiftSide("covenant", 15, "Saved Spire Courier");
                api.changeMorality(15, "Saved Courier Nolan");
                api.addConsequence("Healed Courier Nolan at Obsidian Spire.");
                api.closeDialogue();
              }
            },
            {
              label: "Loot his pack (+1 Tonic, +20c · +10 Syndicate, -12 Evil)",
              tag: "🗡️ Syndicate · -Evil",
              tagClass: "moral-evil",
              action: () => {
                state.potions += 1;
                state.gold += 20;
                f.sq_courierDone = "robbed";
                api.shiftSide("syndicate", 10, "Looted Courier");
                api.changeMorality(-12, "Robbed Wounded Courier");
                api.addConsequence("Looted Courier Nolan's pack.");
                api.closeDialogue();
              }
            },
            { label: "Press onward.", action: () => api.closeDialogue() }
          ]
        };
      }
      return { speaker: "Courier Nolan", role: "Spire Gatehouse", portrait: "courier", text: f.sq_courierDone === "saved" ? "Go bring down Vaelkor!" : "Heartless fiend...", choices: [{ label: "Move on.", action: () => api.closeDialogue() }] };
    }

    if (talkId === "vaelkor") {
      if (f.vaelkorBattleActive) {
        return { speaker: "Regent Vaelkor", role: "Ash Regent", portrait: "malakor", text: "Let the Starlit Throne test your mettle!", choices: [{ label: "Fight!", action: () => api.closeDialogue() }] };
      }
      if (f.vaelkorDefeated) {
        const choices = [
          {
            label: "Shatter the Ashen Crown in radiant light (+25 Good)",
            tag: "Moral · +Good",
            tagClass: "moral-good",
            action: () => { api.changeMorality(25, "Shattered the Ashen Crown"); api.finishEnding("shatter"); }
          },
          {
            label: state.swornSide ? `Claim the Throne for the ${SIDES[state.swornSide].name}` : "Seal the Throne with an Oath of Balance",
            tag: state.swornSide ? `${SIDES[state.swornSide].icon} Side Decree` : "Political Balance",
            tagClass: "tactical",
            action: () => api.finishEnding(state.swornSide || "seal")
          },
          {
            label: "Seize the Ashen Crown for yourself (-35 Evil)",
            tag: "Moral · -Evil",
            tagClass: "moral-evil",
            action: () => { api.changeMorality(-35, "Seized the Ashen Crown"); api.finishEnding("crown"); }
          }
        ];
        return {
          speaker: "Starlit Throne",
          role: "Heart of Obsidian Spire",
          portrait: "malakor",
          text: "Regent Vaelkor falls before the Starlit Throne. Decree the political and moral fate of the Ashen Realms:",
          choices
        };
      }

      const choices = [
        {
          label: "Draw your blade and fight Regent Vaelkor!",
          tag: "Final Battle",
          tagClass: "tactical",
          action: () => {
            f.vaelkorBattleActive = true;
            api.spawnZoneEnemies();
            api.toast("Final Battle: Defeat Regent Vaelkor!", "decision");
            SFX.slash();
            api.closeDialogue();
          }
        }
      ];
      if (state.morality >= 45) {
        choices.push({
          label: "[Radiant Paragon] Shatter Vaelkor's curse with your Halo",
          tag: "Good Path",
          tagClass: "moral-good",
          action: () => { f.vaelkorDefeated = true; api.changeMorality(15, "Radiant Cleansing"); api.openDialogue("vaelkor"); }
        });
      }
      if (state.morality <= -45) {
        choices.push({
          label: "[Dread Tyrant] Compel Vaelkor to kneel!",
          tag: "Evil Path",
          tagClass: "moral-evil",
          action: () => { f.vaelkorDefeated = true; api.changeMorality(-15, "Dominated Vaelkor"); api.openDialogue("vaelkor"); }
        });
      }
      choices.push({ label: "Prepare longer.", action: () => api.closeDialogue() });

      return {
        speaker: "Regent Vaelkor",
        role: "Ash Regent",
        portrait: "malakor",
        text:
          "So, the envoy of " + (state.swornSide ? `the ${SIDES[state.swornSide].name}` : "no Side") + " reaches the Starlit Throne.\n" +
          (f.sterlingSecret === "fortified" || state.swornSide === "covenant" ? "Covenant steel marches beside you. " : "") +
          (f.millOutcome === "truce" || f.millOutcome === "burned" || state.swornSide === "syndicate" ? "Syndicate blades back your claim. " : "") +
          (state.swornSide === "wardens" ? "Free Warden outriders hold your flanks. " : "") +
          "\nWill you break the Ashen Crown, give it to your Side, or claim it alone?",
        choices
      };
    }

    if (talkId === "ally_spire") {
      return { speaker: "Sworn Ally", role: "Spire Vanguard", portrait: "guard", text: "Engage Vaelkor and our Side strikes alongside you!", choices: [{ label: "For our Side!", action: () => api.closeDialogue() }] };
    }

    if (talkId === "sign_bastion") {
      return {
        speaker: "Sunhaven Realm Atlas",
        role: "Sides & 6-Realm Guide",
        portrait: "guildmaster",
        text:
          "• SIDES: Sunlit Covenant (Rowan), Ashen Syndicate (Vane/Jax), Free Wardens (Fen/Tamsin).\n" +
          "• Reach 25+ standing with a Side to swear your Oath and unlock unique perks & Spire allies!\n" +
          "• Emerald rings are Safe Spots & Auto-Save anchors.",
        choices: [{ label: "Close", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "fountain") {
      return {
        speaker: "Sunhaven Fountain",
        role: "Sanctuary Safe Spot",
        portrait: "villager",
        text: isGood ? "Sunlight dances across the basin around your halo." : isEvil ? "Dark ripples mirror your crimson eyes." : "Cool spring water restores weary travelers.",
        choices: [
          {
            label: "Rest at Fountain & Auto-Save (Full HP & Will)",
            tag: "Safe Spot",
            tagClass: "moral-good",
            action: () => { api.restAtSafeSpot("Sunhaven Fountain"); api.closeDialogue(); }
          },
          { label: "Leave", action: () => api.closeDialogue() }
        ]
      };
    }

    return null;
  }

  function buildEpilogue(state, finalChoice) {
    const f = state.flags;
    const tier = getAlignmentTier(state.morality);
    const { sideQuests } = getQuestLists(state);
    const completedSide = sideQuests.filter((q) => q.done).length;
    const sideName = state.swornSide ? SIDES[state.swornSide].name : "Unaligned";

    let title = "Warden of the Balance";
    let summary = "Through hard choices across all six realms, Sunhaven endured the ashen storm.";

    if (finalChoice === "covenant" || (state.swornSide === "covenant" && finalChoice !== "crown")) {
      title = tier.kind === "evil" ? "Iron Inquisitor of the Covenant" : "High Paladin of the Sunlit Covenant";
      summary = `United under the Sunlit Covenant banner, your ${tier.label.toLowerCase()} rule forged strict order across all six realms.`;
    } else if (finalChoice === "syndicate" || (state.swornSide === "syndicate" && finalChoice !== "shatter")) {
      title = tier.kind === "good" ? "Velvet Broker of the Syndicate" : "Shadow Sovereign of the Ashen Syndicate";
      summary = `The Ashen Syndicate seized the Starlit Throne, turning border tolls, black markets, and Spire relics into an empire.`;
    } else if (finalChoice === "wardens" || state.swornSide === "wardens") {
      title = tier.kind === "evil" ? "Warlord of the Borderfolk" : "First Protector of the Free Wardens";
      summary = `With the Free Wardens triumphant, townsfolk, miners, and rangers tore down royal tolls and rebuilt a free valley.`;
    } else if (finalChoice === "crown" || state.morality <= -40) {
      title = "Ashen Sovereign of Crownward";
      summary = "Under your solitary iron grip, every realm from Ironpeak Crags to Gloomfen Bog kneels before the Starlit Throne.";
    } else if (finalChoice === "shatter" && state.morality >= 35) {
      title = "Radiant Paragon of Sunhaven";
      summary = "With the Ashen Crown shattered in blinding light, songs of your mercy ring across all six realms.";
    }

    const cards = [
      { title: "Moral & Political Identity", body: `${tier.label} (${state.morality > 0 ? "+" : ""}${state.morality}) · Sworn Side: ${sideName}.` },
      { title: "Faction Standings", body: `🛡️ Covenant: ${getSideStanding(state, "covenant")} · 🗡️ Syndicate: ${getSideStanding(state, "syndicate")} · 🌲 Wardens: ${getSideStanding(state, "wardens")}.` },
      { title: "Side Quests & Charter", body: `Side Quests: ${completedSide}/${sideQuests.length} · Charter: ${f.charter || "None"} · Weir: ${f.millOutcome || "Unsettled"}.` },
      { title: "Crags, Bog & Moonwell", body: `Shaft: ${f.sq_mineDone || "Untouched"} · Moonwell: ${f.shrine || "Untouched"} · Seer: ${f.sq_witchDone || "Untouched"}.` }
    ];

    return { title, summary, cards };
  }

  return {
    SIDES,
    getAlignmentTier,
    getSideStanding,
    getLeadingSide,
    getPriceMultiplier,
    getQuestHint,
    getQuestLists,
    getNPCQuestMarker,
    getDialogue,
    buildEpilogue
  };
})();
