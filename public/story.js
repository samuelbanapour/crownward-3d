// Crownward: Ashen Realms — 7 Main Story Arcs, 10 Side Quests, Waystones & Morality System
window.Story = (() => {
  function getAlignmentTier(morality) {
    if (morality >= 60) return { label: "Radiant Paragon", kind: "good" };
    if (morality >= 25) return { label: "Sworn Justiciar", kind: "good" };
    if (morality > -25) return { label: "Grey Nomad", kind: "neutral" };
    if (morality > -60) return { label: "Cruel Marauder", kind: "evil" };
    return { label: "Dread Tyrant", kind: "evil" };
  }

  function getPriceMultiplier(morality) {
    if (morality >= 25) return 0.85;
    if (morality <= -25) return 1.2;
    return 1.0;
  }

  function formatCost(base, morality) {
    return Math.max(1, Math.round(base * getPriceMultiplier(morality)));
  }

  function getQuestHint(state) {
    const f = state.flags;
    if (!f.metRowan) return "Speak with Commander Rowan in Sunhaven Plaza (top-right).";
    if (!f.charter) return "Award the Royal Charter with Commander Rowan (Brynn vs Lyss).";
    if (!f.millOutcome) return "Travel south to Riverwatch Weir to settle the Redcloak blockade.";
    if (!f.shrine) return "Explore Eldermist Forest (east) for the Moonwell Shrine & Side Quests.";
    if (!f.sterlingResolved) return "Speak with Reeve Sterling (top-left of Plaza) about the treasury audit.";
    if (!f.endingReached) return "March east into Obsidian Spire (via Forest or Crags) and face Regent Vaelkor.";
    return "Your reign is written! Explore side quests across the 6 realms or open Ledger [Tab].";
  }

  function getQuestLists(state) {
    const f = state.flags;
    const herbs = f.herbCount || 0;
    const wisps = f.wispCount || 0;

    const mainQuests = [
      {
        title: "The Royal Charter",
        done: !!f.charter,
        desc: f.charter === "brynn"
          ? "Backed Smith Brynn's Foundry (+5 Attack)."
          : f.charter === "lyss"
          ? "Backed Alchemist Lyss's Lab (+30 Will, +2 Tonics)."
          : "Speak with Commander Rowan in Sunhaven Plaza."
      },
      {
        title: "Old Merek's Debt",
        done: !!f.merek,
        desc: f.merek === "helped"
          ? "Gave Merek 15c; he found shelter."
          : f.merek === "robbed"
          ? "Seized Merek's silver locket for 25c."
          : "Old Merek begs near southern Sunhaven Plaza."
      },
      {
        title: "Ambush on Eldermist Road",
        done: !!f.sera,
        desc: f.sera === "saved"
          ? "Rescued Peddler Sera; she opened a relic stall in Sunhaven."
          : f.sera === "extorted"
          ? "Demanded 35c escort fee from Sera."
          : f.sera === "looted"
          ? "Plundered Sera's caravan in Eldermist Forest."
          : "Locate Peddler Sera in eastern Eldermist Forest."
      },
      {
        title: "The Moonwell Shrine",
        done: !!f.shrine,
        desc: f.shrine === "good"
          ? "Purified in radiant light (+25 Max HP & Safe Spot)."
          : f.shrine === "evil"
          ? "Tainted with shadow blood (+5 Atk & Lifesteal)."
          : "Find the Moonwell in northern Eldermist Forest."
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
      {
        title: "Starbloom Harvest (Forest)",
        done: !!f.sq_herbsDone,
        desc: f.sq_herbsDone
          ? `Completed (${f.sq_herbsDone}).`
          : `Gather 3 Starbloom herbs in Eldermist Forest (${herbs}/3), then deliver to Lyss or Smuggler Jax.`
      },
      {
        title: "Western Catacombs (Bastion)",
        done: f.sq_crypt === "consecrated" || f.sq_crypt === "looted",
        desc: f.sq_crypt === "active"
          ? "Banish the Catacomb Shades west of Plaza, then return to Caretaker Orin."
          : f.sq_crypt ? `Completed (${f.sq_crypt}).` : "Speak with Caretaker Orin in Sunhaven's western catacombs."
      },
      {
        title: "Golden Stag Feast (Bastion)",
        done: !!f.sq_feast,
        desc: f.sq_feast ? `Completed (${f.sq_feast}).` : "Speak with Innkeeper Tamsin at the Golden Stag Inn."
      },
      {
        title: "Fen's Lost Wolfhound (Forest)",
        done: !!f.sq_houndDone,
        desc: f.sq_houndDone ? `Completed (${f.sq_houndDone}).` : "Speak with Ranger Fen in SW Eldermist Forest and search the NE Wolf Hollow."
      },
      {
        title: "Sunken Strongbox (Weir)",
        done: !!f.sq_crateDelivered,
        desc: f.sq_crateTaken
          ? "Strongbox recovered! Bring tools to Smith Brynn or spices to Innkeeper Tamsin."
          : "Speak with Smuggler Jax at Riverwatch Weir's south dock."
      },
      {
        title: "Collapsed Shaft (Ironpeak)",
        done: !!f.sq_mineDone,
        desc: f.sq_mineDone ? `Completed (${f.sq_mineDone}).` : "Head north to Ironpeak Crags and speak with Foreman Torin."
      },
      {
        title: "Watchfire Signal (Ironpeak)",
        done: f.sq_beacon === "lit",
        desc: f.sq_beacon === "lit"
          ? "Watchfire lit! Outriders weakened Vaelkor's Spire shades."
          : "Speak with Scout Kira in NE Ironpeak Crags and light the Watchfire."
      },
      {
        title: "Gloomfen Distillation (Bog)",
        done: !!f.sq_witchDone,
        desc: f.sq_witchDone
          ? `Completed (${f.sq_witchDone}).`
          : `Collect 3 Marsh Wisps in Gloomfen Bog (${wisps}/3) for Seer Vesper.`
      },
      {
        title: "Sunken Belltower (Bog)",
        done: !!f.sq_bellDone,
        desc: f.sq_bellDone ? `Completed (${f.sq_bellDone}).` : "Inspect the ancient Belltower in SE Gloomfen Bog."
      },
      {
        title: "Courier's Dispatch (Spire)",
        done: !!f.sq_courierDone,
        desc: f.sq_courierDone ? `Completed (${f.sq_courierDone}).` : "Speak with Courier Nolan inside Obsidian Spire's gatehouse."
      }
    ];

    return { mainQuests, sideQuests };
  }

  function getNPCQuestMarker(npc, state) {
    const f = state.flags;
    if (npc.id === "rowan" && !f.charter) return "!";
    if (npc.id === "merek" && !f.merek) return "!";
    if (npc.id === "sterling" && f.metRowan && !f.sterlingResolved) return "!";
    if (npc.id === "sera_forest" && !f.sera) return "!";
    if (npc.id === "vane" && !f.millOutcome) return "!";
    if (npc.id === "vaelkor" && !f.endingReached) return "!";

    if (npc.id === "orin" && f.sq_crypt !== "consecrated" && f.sq_crypt !== "looted") return "?";
    if (npc.id === "tamsin" && (!f.sq_feast || (f.sq_crateTaken && !f.sq_crateDelivered))) return "?";
    if (npc.id === "lyss" && (f.herbCount || 0) >= 3 && !f.sq_herbsDone) return "?";
    if (npc.id === "brynn" && f.sq_crateTaken && !f.sq_crateDelivered) return "?";
    if (npc.id === "fen" && !f.sq_houndDone) return "?";
    if (npc.id === "hound" && !f.sq_houndDone) return "?";
    if (npc.id === "jax" && (!f.sq_crateTaken || ((f.herbCount || 0) >= 3 && !f.sq_herbsDone))) return "?";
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
          action: () => {
            api.restAtSafeSpot(`${World.WAYSTONES[state.mapId].label} Waystone`);
            api.closeDialogue();
          }
        }
      ];
      for (const [id, ws] of Object.entries(World.WAYSTONES)) {
        if (id !== state.mapId && f.discoveredWaystones[id]) {
          choices.push({
            label: `Travel to ${ws.label} (${World.MAPS[id].name})`,
            tag: "Fast Travel",
            tagClass: "tactical",
            action: () => {
              api.fastTravel(id);
              api.closeDialogue();
            }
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
        text: "A ring of protective embers keeps beasts at bay. Resting here restores all Health and Willpower and anchors your Auto-Save respawn point.",
        choices: [
          {
            label: "Rest at Hearth & Auto-Save (Full HP & Will)",
            tag: "Safe Spot",
            tagClass: "moral-good",
            action: () => {
              api.restAtSafeSpot(campName);
              api.closeDialogue();
            }
          },
          { label: "Keep moving.", action: () => api.closeDialogue() }
        ]
      };
    }

    if (talkId === "open_chest" && obj) {
      f[`chest_${state.mapId}_${obj.cx}_${obj.cy}`] = true;
      const goldGain = 25 + ((obj.cx + obj.cy) % 20);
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
        text: `You harvest a luminous Starbloom (${f.herbCount}/3 collected).\nBring 3 to Alchemist Lyss in Sunhaven or sell them to Smuggler Jax at Riverwatch Weir.`,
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
        text: `You seal a drifting Marsh Wisp in glass (${f.wispCount}/3 collected).\nBring 3 to Seer Vesper in NW Gloomfen Bog.`,
        choices: [{ label: "Continue", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "pickup_crate") {
      f.sq_crateTaken = true;
      SFX.coin();
      api.toast("Recovered Sunken Strongbox!", "decision");
      return {
        speaker: "Sunken Strongbox",
        role: "Smuggler's Dock",
        portrait: "smuggler",
        text: "Inside are masterwork Foundry tools AND sealed jars of saffron spice.\nDeliver the tools to Smith Brynn or the spices to Innkeeper Tamsin in Sunhaven!",
        choices: [{ label: "Haul strongbox", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "rowan") {
      f.metRowan = true;
      if (!f.charter) {
        return {
          speaker: "Commander Rowan",
          role: "Crownward Marshal",
          portrait: "guildmaster",
          text:
            "Welcome to Sunhaven Bastion. Regent Vaelkor gathers ashen legions inside Obsidian Spire to the far east, and our council can fund only ONE Royal Charter.\n\n" +
            "Smith Brynn's Foundry sharpens steel; Alchemist Lyss's Lab expands Will magic. This is a strategic decision — neither path taints your soul.",
          choices: [
            {
              label: "Grant Charter to Smith Brynn (+5 Sword Attack, Foundry discount)",
              tag: "Tactical Decision",
              tagClass: "tactical",
              action: () => {
                f.charter = "brynn";
                state.atk += 5;
                api.addConsequence("Awarded Royal Charter to Smith Brynn (+5 Attack).");
                api.toast("Decision: Brynn's Foundry Empowered!", "decision");
                SFX.decision();
                api.openDialogue("rowan_done");
              }
            },
            {
              label: "Grant Charter to Alchemist Lyss (+30 Max Will, +2 Tonics)",
              tag: "Tactical Decision",
              tagClass: "tactical",
              action: () => {
                f.charter = "lyss";
                state.maxWill += 30;
                state.will = state.maxWill;
                state.potions += 2;
                api.addConsequence("Awarded Royal Charter to Alchemist Lyss (+30 Will, +2 Tonics).");
                api.toast("Decision: Lyss's Lab Empowered!", "decision");
                SFX.decision();
                api.openDialogue("rowan_done");
              }
            },
            { label: "I need a moment.", action: () => api.closeDialogue() }
          ]
        };
      }
      return {
        speaker: "Commander Rowan",
        role: "Crownward Marshal",
        portrait: "guildmaster",
        text: isGood
          ? "Your radiant halo inspires the Bastion watch! Attune Waystones across the 6 realms to fast-travel swiftly."
          : isEvil
          ? "Those horns unsettle the garrison... Yet Sunhaven still needs your blade against Regent Vaelkor."
          : "Explore the 6 realms, resolve side quests, and march east to Obsidian Spire when ready.",
        choices: [{ label: "Farewell.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "rowan_done") {
      return {
        speaker: "Commander Rowan",
        role: "Crownward Marshal",
        portrait: "guildmaster",
        text: "The Charter is sealed! Speak with Reeve Sterling across the plaza, check the Catacombs or Golden Stag Inn for side work, and settle Riverwatch Weir to the south.",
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
              label: "Give Merek 15c for lodging and bread",
              tag: "Cost: 15c · Moral",
              tagClass: "moral-good",
              disabled: state.gold < 15,
              action: () => {
                state.gold -= 15;
                f.merek = "helped";
                api.changeMorality(15, "Kindness to Old Merek");
                api.addConsequence("Gave 15c to Old Merek; he found warm shelter.");
                api.closeDialogue();
              }
            },
            {
              label: "Wrench his silver locket away (+25c)",
              tag: "+25c · Moral",
              tagClass: "moral-evil",
              action: () => {
                state.gold += 25;
                f.merek = "robbed";
                api.changeMorality(-18, "Robbed Old Merek");
                api.addConsequence("Stole Old Merek's silver locket for 25c.");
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
        text: f.merek === "helped" ? "May the twin stars guard your steps, champion!" : "Stay back... take no more from me!",
        choices: [{ label: "Leave.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "citizen") {
      return {
        speaker: "Bastion Citizen",
        role: "Sunhaven Townsfolk",
        portrait: "villager",
        text: isGood
          ? "A true paragon walks among us! Brynn and Lyss cut their prices 15% out of gratitude!"
          : isEvil
          ? "Look at those horns! Merchants marked prices up 20% just to stay open!"
          : "Sunhaven's Fountain right here is a Sanctuary Safe Spot — beasts never cross its ring.",
        choices: [{ label: "Move on.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "brynn") {
      const bladeCost = formatCost(f.charter === "brynn" ? 28 : 40, state.morality);
      const armorCost = formatCost(35, state.morality);
      const choices = [];
      if (f.sq_crateTaken && !f.sq_crateDelivered) {
        choices.push({
          label: "Deliver Sunken Strongbox Foundry Tools (+4 Sword Attack)",
          tag: "Side Quest · Tactical",
          tagClass: "tactical",
          action: () => {
            f.sq_crateDelivered = "brynn";
            state.atk += 4;
            SFX.decision();
            api.addConsequence("Delivered salvaged foundry tools to Smith Brynn (+4 Attack).");
            api.toast("Brynn tempered your blade (+4 Attack)!", "decision");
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
        role: "Master Armorer",
        portrait: "blacksmith",
        text: isGood ? "A 15% righteous discount for Sunhaven's hero!" : isEvil ? "Pay the 20% dread markup or walk out." : "Need finer steel or iron mail?",
        choices
      };
    }

    if (talkId === "lyss") {
      const potCost = formatCost(f.charter === "lyss" ? 12 : 18, state.morality);
      const willCost = formatCost(32, state.morality);
      const choices = [];
      if ((f.herbCount || 0) >= 3 && !f.sq_herbsDone) {
        choices.push({
          label: "Deliver 3 Starblooms for Bastion remedies (+25c, +2 Tonics)",
          tag: "Side Quest · Moral",
          tagClass: "moral-good",
          action: () => {
            f.sq_herbsDone = "lyss";
            state.gold += 25;
            state.potions += 2;
            api.changeMorality(10, "Starbloom Remedies");
            api.addConsequence("Delivered 3 Starblooms to Alchemist Lyss.");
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
        role: "Elixir Crafter",
        portrait: "alchemist",
        text: (!f.sq_herbsDone ? `Find 3 Starbloom herbs in Eldermist Forest (${f.herbCount || 0}/3) and bring them here!\n\n` : "") +
          (isEvil ? "Eyes off my vials — +20% dread markup." : "Tonics restore flesh; Will focuses channel storm and light."),
        choices
      };
    }

    if (talkId === "tamsin") {
      const choices = [];
      if (f.sq_crateTaken && !f.sq_crateDelivered) {
        choices.push({
          label: "Deliver Strongbox Saffron Spices (+40c, +2 Tonics)",
          tag: "Side Quest · Tactical",
          tagClass: "tactical",
          action: () => {
            f.sq_crateDelivered = "tamsin";
            state.gold += 40;
            state.potions += 2;
            SFX.coin();
            api.addConsequence("Sold salvaged saffron spices to Golden Stag Inn (+40c, +2 Tonics).");
            api.toast("Tamsin paid 40c & 2 Tonics!", "decision");
            api.openDialogue("tamsin");
          }
        });
      }
      if (!f.sq_feast) {
        choices.push(
          {
            label: "Sponsor a warm feast for Sunhaven's orphans (Cost: 25c)",
            tag: "Cost: 25c · Moral",
            tagClass: "moral-good",
            disabled: state.gold < 25,
            action: () => {
              state.gold -= 25;
              f.sq_feast = "sponsored";
              state.hp = state.maxHp;
              state.will = state.maxWill;
              api.changeMorality(18, "Sponsored Orphan Feast");
              api.addConsequence("Sponsored a warm feast at Golden Stag Inn.");
              api.closeDialogue();
            }
          },
          {
            label: "Skim Tamsin's till & water the cider (+45c)",
            tag: "+45c · Moral",
            tagClass: "moral-evil",
            action: () => {
              state.gold += 45;
              f.sq_feast = "robbed";
              api.changeMorality(-15, "Robbed Golden Stag Inn");
              api.addConsequence("Skimmed Tamsin's till and watered the cider.");
              api.closeDialogue();
            }
          }
        );
      }
      choices.push({ label: "Leave Inn.", action: () => api.closeDialogue() });
      return {
        speaker: "Innkeeper Tamsin",
        role: "Golden Stag Inn",
        portrait: "innkeeper",
        text: !f.sq_feast
          ? "For 25 crowns I can feed every orphan behind the inn tonight — or are you eyeing my coinbox?"
          : "Warm hearths keep hope alive across the realms.",
        choices
      };
    }

    if (talkId === "orin") {
      if (!f.sq_crypt) {
        return {
          speaker: "Caretaker Orin",
          role: "Catacomb Warden",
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
        return {
          speaker: "Caretaker Orin",
          role: "Catacomb Warden",
          portrait: "caretaker",
          text: "Those wraiths are still prowling west of here!",
          choices: [{ label: "On it!", action: () => api.closeDialogue() }]
        };
      }
      if (f.sq_crypt === "cleared") {
        return {
          speaker: "Caretaker Orin",
          role: "Catacomb Warden",
          portrait: "caretaker",
          text: "The shades vanished! One dropped a buried Noble's Signet Ring. Consecrate the tombs or keep the ring?",
          choices: [
            {
              label: "Consecrate the tombs (+15 Max HP)",
              tag: "Moral",
              tagClass: "moral-good",
              action: () => {
                f.sq_crypt = "consecrated";
                state.maxHp += 15;
                state.hp = state.maxHp;
                api.changeMorality(15, "Consecrated Catacombs");
                api.addConsequence("Consecrated Sunhaven's Western Catacombs (+15 Max HP).");
                api.closeDialogue();
              }
            },
            {
              label: "Pocket the Noble's Signet (+45c, +2 Attack)",
              tag: "+45c · Moral",
              tagClass: "moral-evil",
              action: () => {
                f.sq_crypt = "looted";
                state.gold += 45;
                state.atk += 2;
                api.changeMorality(-15, "Looted Noble's Tomb");
                api.addConsequence("Kept the buried Noble's Signet (+45c, +2 Attack).");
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
        text: f.sq_crypt === "consecrated" ? "Peace rests upon the tombs once more." : "The dead remember who stole their ring...",
        choices: [{ label: "Leave.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "sterling") {
      if (!f.sterlingResolved) {
        if (!f.metRowan) {
          return {
            speaker: "Reeve Sterling",
            role: "Sunhaven Reeve",
            portrait: "mayor",
            text: "Speak with Commander Rowan across the plaza first.",
            choices: [{ label: "Will do.", action: () => api.closeDialogue() }]
          };
        }
        return {
          speaker: "Reeve Sterling",
          role: "Sunhaven Reeve",
          portrait: "mayor",
          text: "Quiet! I diverted 80 crowns from road repairs to hire scouts tracking Vaelkor. If you keep my secret, I'll raise Bastion barricades and send Captain Vey with you to Obsidian Spire.",
          choices: [
            {
              label: "Keep his secret & fortify Bastion (Captain Vey joins Spire battle)",
              tag: "Pragmatic Decision",
              tagClass: "tactical",
              action: () => {
                f.sterlingResolved = "fortified";
                f.sterlingSecret = "fortified";
                api.addConsequence("Kept Sterling's secret; fortified Bastion & gained Captain Vey's aid.");
                api.toast("Decision: Sunhaven Fortified!", "decision");
                SFX.decision();
                api.closeDialogue();
              }
            },
            {
              label: "Expose Sterling publicly for transparency (+1 Tonic, no barricades)",
              tag: "Political Decision",
              tagClass: "tactical",
              action: () => {
                f.sterlingResolved = "exposed";
                f.sterlingSecret = "exposed";
                state.potions += 1;
                api.addConsequence("Exposed Sterling's audit publicly; civic council took charge.");
                api.toast("Decision: Audit Exposed!", "decision");
                SFX.decision();
                api.closeDialogue();
              }
            },
            {
              label: "Blackmail Sterling for 75c hush money",
              tag: "+75c · Moral",
              tagClass: "moral-evil",
              action: () => {
                f.sterlingResolved = "blackmailed";
                f.sterlingSecret = "blackmailed";
                state.gold += 75;
                api.changeMorality(-18, "Blackmailed Reeve Sterling");
                api.addConsequence("Extorted 75c from Reeve Sterling.");
                api.closeDialogue();
              }
            }
          ]
        };
      }
      return {
        speaker: "Reeve Sterling",
        role: "Sunhaven Reeve",
        portrait: "mayor",
        text: f.sterlingResolved === "fortified" ? "Captain Vey awaits you inside Obsidian Spire." : "Leave me to my ruined ledger.",
        choices: [{ label: "Leave.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "guard") {
      return {
        speaker: "Captain Vey",
        role: "Bastion Shieldwall",
        portrait: "guard",
        text: "Barricades are locked! My vanguard will meet you at the Starlit Throne inside Obsidian Spire.",
        choices: [{ label: "See you there.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "sera_forest") {
      return {
        speaker: "Peddler Sera",
        role: "Stranded Merchant",
        portrait: "merchant",
        text: "Timber wolves trapped my spice cart in Eldermist Forest! Help me back to Sunhaven Plaza!",
        choices: [
          {
            label: "Escort Sera safely to Sunhaven (free)",
            tag: "Moral",
            tagClass: "moral-good",
            action: () => {
              f.sera = "saved";
              api.changeMorality(18, "Rescued Peddler Sera");
              api.addConsequence("Rescued Peddler Sera; she opened a relic stall in Sunhaven.");
              api.closeDialogue();
            }
          },
          {
            label: "Demand 35c 'escort toll'",
            tag: "+35c · Moral",
            tagClass: "moral-evil",
            action: () => {
              f.sera = "extorted";
              state.gold += 35;
              api.changeMorality(-15, "Extorted Peddler Sera");
              api.addConsequence("Extorted 35c from Peddler Sera.");
              api.closeDialogue();
            }
          },
          {
            label: "Drive her off and loot her cart (+60c)",
            tag: "+60c · Moral",
            tagClass: "moral-evil",
            action: () => {
              f.sera = "looted";
              state.gold += 60;
              api.changeMorality(-25, "Plundered Sera's Cart");
              api.addConsequence("Plundered Peddler Sera's cart (+60c).");
              api.closeDialogue();
            }
          }
        ]
      };
    }

    if (talkId === "sera_town") {
      const relicCost = formatCost(45, state.morality);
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

    if (talkId === "fen") {
      return {
        speaker: "Ranger Fen",
        role: "Eldermist Tracker",
        portrait: "hermit",
        text: f.sq_houndDone === "saved"
          ? "Bramble's back by the campfire! My blade technique served you well, yes?"
          : f.sq_houndDone === "abandoned"
          ? "Just a bloodstained collar... you left Bramble to the wolves."
          : "My wolfhound Bramble bolted toward the NE Wolf Hollow! Find him and I'll teach you Forest Fang (+3 Attack).",
        choices: [{ label: "Understood.", action: () => api.closeDialogue() }]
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
            label: "Use 1 Tonic to heal Bramble & send him home (+3 Attack)",
            tag: "1 Tonic · Moral",
            tagClass: "moral-good",
            disabled: state.potions < 1,
            action: () => {
              state.potions -= 1;
              f.sq_houndDone = "saved";
              state.atk += 3;
              api.changeMorality(15, "Saved Fen's Wolfhound");
              api.addConsequence("Healed Ranger Fen's wolfhound; learned Forest Fang (+3 Attack).");
              api.closeDialogue();
            }
          },
          {
            label: "Take his silver collar & leave him (+35c)",
            tag: "+35c · Moral",
            tagClass: "moral-evil",
            action: () => {
              state.gold += 35;
              f.sq_houndDone = "abandoned";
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
          text: "• Dawn Rite: Offer 20c to purify the Moonwell (+25 Max HP & turns into a Safe Spot).\n• Ash Rite: Spill blood upon the stone (+5 Attack & Shadow Drain lifesteal).",
          choices: [
            {
              label: "Purify the Moonwell with 20c",
              tag: "Cost: 20c · Moral",
              tagClass: "moral-good",
              disabled: state.gold < 20,
              action: () => {
                state.gold -= 20;
                f.shrine = "good";
                state.maxHp += 25;
                state.hp = state.maxHp;
                state.will = state.maxWill;
                api.changeMorality(25, "Purified Moonwell Shrine");
                api.addConsequence("Purified the Moonwell Shrine (+25 Max HP & Safe Spot).");
                api.closeDialogue();
              }
            },
            {
              label: "Corrupt the Moonwell in blood",
              tag: "-15 HP · Moral",
              tagClass: "moral-evil",
              disabled: state.hp <= 16,
              action: () => {
                state.hp -= 15;
                f.shrine = "evil";
                state.atk += 5;
                state.lifesteal = true;
                api.changeMorality(-30, "Corrupted Moonwell Shrine");
                api.addConsequence("Corrupted the Moonwell Shrine (+5 Attack & Lifesteal).");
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
            action: () => {
              api.restAtSafeSpot("Radiant Moonwell");
              api.closeDialogue();
            }
          }] : []),
          { label: "Step away.", action: () => api.closeDialogue() }
        ]
      };
    }

    if (talkId === "hob") {
      return {
        speaker: "Miller Hob",
        role: "Weir Keeper",
        portrait: "miller",
        text: !f.millOutcome ? "Boss Vane's Redcloaks threaten to torch our watermill!" : "The weir flows steadily thanks to you.",
        choices: [{ label: "Stay safe.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "vane") {
      if (f.millBattleActive) {
        return {
          speaker: "Boss Vane",
          role: "Redcloak Captain",
          portrait: "bandit",
          text: "Cut 'em down, boys!",
          choices: [{ label: "Draw steel!", action: () => api.closeDialogue() }]
        };
      }
      if (!f.millOutcome) {
        return {
          speaker: "Boss Vane",
          role: "Redcloak Captain",
          portrait: "bandit",
          text: "Riverwatch Weir pays our tax or burns tonight. What's your move?",
          choices: [
            {
              label: "Pay Vane 40c out of pocket for peace (+15 Max HP)",
              tag: "Cost: 40c · Moral",
              tagClass: "moral-good",
              disabled: state.gold < 40,
              action: () => {
                state.gold -= 40;
                f.millOutcome = "paid";
                state.maxHp += 15;
                state.hp = Math.min(state.maxHp, state.hp + 15);
                api.changeMorality(15, "Bought Peace at Riverwatch");
                api.addConsequence("Paid off Vane peacefully; Hob gifted +15 Max HP.");
                api.closeDialogue();
              }
            },
            {
              label: "Fight Vane's Redcloaks to defend the Mill!",
              tag: "Combat · Moral",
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
              label: "Broker a Pragmatic Truce: 10% toll for bridge security",
              tag: "Tactical Decision",
              tagClass: "tactical",
              action: () => {
                f.millOutcome = "truce";
                api.addConsequence("Brokered Weir Truce: Redcloaks guard the bridge & join you at Spire.");
                api.toast("Decision: Weir Truce Sealed!", "decision");
                SFX.decision();
                api.closeDialogue();
              }
            },
            {
              label: "Join Vane and torch the Watermill (+75c)",
              tag: "+75c · Moral",
              tagClass: "moral-evil",
              action: () => {
                f.millOutcome = "burned";
                state.gold += 75;
                api.changeMorality(-30, "Burned Riverwatch Mill");
                api.addConsequence("Helped Vane burn Riverwatch Mill (+75c).");
                api.closeDialogue();
              }
            }
          ]
        };
      }
      return {
        speaker: "Boss Vane",
        role: f.millOutcome === "truce" ? "Weir Tollmaster" : "Redcloak Captain",
        portrait: "bandit",
        text: "A deal's a deal. My blades back you inside Obsidian Spire.",
        choices: [{ label: "Stay sharp.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "jax") {
      const choices = [];
      if ((f.herbCount || 0) >= 3 && !f.sq_herbsDone) {
        choices.push({
          label: "Sell 3 Starblooms on the black market (+55c)",
          tag: "+55c · Moral",
          tagClass: "moral-evil",
          action: () => {
            f.sq_herbsDone = "jax";
            state.gold += 55;
            api.changeMorality(-12, "Sold Herbs to Smuggler");
            api.addConsequence("Sold Starblooms to Smuggler Jax (+55c).");
            api.openDialogue("jax");
          }
        });
      }
      choices.push({ label: "Leave dock.", action: () => api.closeDialogue() });
      return {
        speaker: "Smuggler Jax",
        role: "Dock Broker",
        portrait: "smuggler",
        text: (!f.sq_crateTaken
          ? "A strongbox sank in the SE cove of this region. Bring its tools to Smith Brynn or its spices to Innkeeper Tamsin in Sunhaven.\n\n"
          : "Strongbox secured! Deliver it to Brynn or Tamsin.\n\n") +
          ((f.herbCount || 0) >= 3 && !f.sq_herbsDone ? "I'll also pay 55 crowns cash for those Starblooms!" : ""),
        choices
      };
    }

    if (talkId === "torin") {
      return {
        speaker: "Foreman Torin",
        role: "Quarry Chief",
        portrait: "miner",
        text: !f.sq_mineDone
          ? "Two miners are trapped behind the Collapsed Shaft! Inspect the mine entrance when ready!"
          : f.sq_mineDone === "rescued" ? "You saved my crew! Ironpeak owes you!" : "You ran off with that sapphire while my men choked...",
        choices: [{ label: "Understood.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "mine") {
      if (f.sq_mineDone) {
        return {
          speaker: "Collapsed Shaft",
          role: "Ironpeak Quarry",
          portrait: "miner",
          text: f.sq_mineDone === "rescued" ? "Timber struts reinforce the cleared shaft." : "The tunnel is sealed forever.",
          choices: [{ label: "Step back.", action: () => api.closeDialogue() }]
        };
      }
      return {
        speaker: "Collapsed Shaft",
        role: "Ironpeak Quarry",
        portrait: "miner",
        text: "Trapped miners call from behind rubble — while an uncut Crown-Sapphire glints in a crumbling side vein!",
        choices: [
          {
            label: "Dig out the trapped miners first (+40c, +20 Max HP)",
            tag: "Side Quest · Moral",
            tagClass: "moral-good",
            action: () => {
              f.sq_mineDone = "rescued";
              state.gold += 40;
              state.maxHp += 20;
              state.hp = Math.min(state.maxHp, state.hp + 20);
              api.changeMorality(20, "Rescued Ironpeak Miners");
              api.addConsequence("Rescued trapped miners at Ironpeak Crags (+20 Max HP).");
              api.closeDialogue();
            }
          },
          {
            label: "Grab the Crown-Sapphire before the cave-in (+80c, +5 Spell)",
            tag: "+80c · Moral",
            tagClass: "moral-evil",
            action: () => {
              f.sq_mineDone = "looted";
              state.gold += 80;
              state.spellPower += 5;
              api.changeMorality(-25, "Abandoned Trapped Miners");
              api.addConsequence("Seized the Crown-Sapphire and left miners buried.");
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
        role: "Crag Lookout",
        portrait: "guard",
        text: f.sq_beacon === "lit"
          ? "The Watchfire burns bright! Outriders already ambushed Vaelkor's outer Spire shades!"
          : "Light the Watchfire Beacon northeast of here so our outriders thin Vaelkor's garrison at Obsidian Spire.",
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
        text: "Ignite the brazier to signal Sunhaven outriders to ambush Obsidian Spire's outer shades.",
        choices: [
          {
            label: "Ignite the Watchfire Beacon!",
            tag: "Side Quest · Tactical",
            tagClass: "tactical",
            action: () => {
              f.sq_beacon = "lit";
              SFX.decision();
              api.addConsequence("Lit the Ironpeak Watchfire; outriders thinned Spire shades.");
              api.toast("Watchfire Lit! Spire shades weakened!", "decision");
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
          return {
            speaker: "Seer Vesper",
            role: "Gloomfen Mystic",
            portrait: "witch",
            text: `Bring me 3 Marsh Wisps from the bog islands (${w}/3 collected). We'll distill either a Pure Elixir or Dreadblade Oil!`,
            choices: [{ label: "I'll hunt the wisps.", action: () => api.closeDialogue() }]
          };
        }
        return {
          speaker: "Seer Vesper",
          role: "Gloomfen Mystic",
          portrait: "witch",
          text: "All 3 Marsh Wisps! Choose what we brew:",
          choices: [
            {
              label: "Brew Pure Elixir (+25 Max Will & heal)",
              tag: "Side Quest · Moral",
              tagClass: "moral-good",
              action: () => {
                f.sq_witchDone = "purified";
                state.maxWill += 25;
                state.will = state.maxWill;
                api.changeMorality(15, "Brewed Pure Elixir");
                api.addConsequence("Used Gloomfen wisps for a Pure Elixir (+25 Max Will).");
                api.closeDialogue();
              }
            },
            {
              label: "Forge Dreadblade Oil (+6 Sword Attack)",
              tag: "Side Quest · Moral",
              tagClass: "moral-evil",
              action: () => {
                f.sq_witchDone = "hexblade";
                state.atk += 6;
                api.changeMorality(-15, "Forged Dreadblade Oil");
                api.addConsequence("Forged Dreadblade Oil from Marsh Wisps (+6 Attack).");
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
        return {
          speaker: "Sunken Belltower",
          role: "Gloomfen Relic",
          portrait: "caretaker",
          text: f.sq_bellDone === "rung" ? "Peaceful chimes echo over the marsh." : "The shattered bell lies silent.",
          choices: [{ label: "Leave.", action: () => api.closeDialogue() }]
        };
      }
      return {
        speaker: "Sunken Belltower",
        role: "Ancient Relic",
        portrait: "caretaker",
        text: "A gilded bronze bell rises above the bog. Ring it for mercy, or crack it for cursed bronze.",
        choices: [
          {
            label: "Ring the Bell of Mercy (+15 Max HP)",
            tag: "Side Quest · Moral",
            tagClass: "moral-good",
            action: () => {
              f.sq_bellDone = "rung";
              state.maxHp += 15;
              state.hp = Math.min(state.maxHp, state.hp + 20);
              api.changeMorality(15, "Rang Bell of Mercy");
              api.addConsequence("Rang the Sunken Belltower of Mercy (+15 Max HP).");
              api.closeDialogue();
            }
          },
          {
            label: "Crack the bell for cursed bronze (+65c)",
            tag: "+65c · Moral",
            tagClass: "moral-evil",
            action: () => {
              f.sq_bellDone = "cracked";
              state.gold += 65;
              api.changeMorality(-20, "Cracked Sacred Bell");
              api.addConsequence("Cracked the Sunken Belltower (+65c).");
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
              label: "Give Nolan 1 Tonic & take his dispatch (+25 Max Will)",
              tag: "1 Tonic · Moral",
              tagClass: "moral-good",
              disabled: state.potions < 1,
              action: () => {
                state.potions -= 1;
                f.sq_courierDone = "saved";
                state.maxWill += 25;
                state.will = state.maxWill;
                api.changeMorality(15, "Saved Courier Nolan");
                api.addConsequence("Healed Courier Nolan at Obsidian Spire.");
                api.closeDialogue();
              }
            },
            {
              label: "Loot his pack & 20c (+1 Tonic, +20c)",
              tag: "+1 Tonic, +20c · Moral",
              tagClass: "moral-evil",
              action: () => {
                state.potions += 1;
                state.gold += 20;
                f.sq_courierDone = "robbed";
                api.changeMorality(-12, "Robbed Wounded Courier");
                api.addConsequence("Looted Courier Nolan's pack at Obsidian Spire.");
                api.closeDialogue();
              }
            },
            { label: "Press onward.", action: () => api.closeDialogue() }
          ]
        };
      }
      return {
        speaker: "Courier Nolan",
        role: "Spire Gatehouse",
        portrait: "courier",
        text: f.sq_courierDone === "saved" ? "Go bring down Vaelkor!" : "Heartless fiend...",
        choices: [{ label: "Move on.", action: () => api.closeDialogue() }]
      };
    }

    if (talkId === "vaelkor") {
      if (f.vaelkorBattleActive) {
        return { speaker: "Regent Vaelkor", role: "Ash Regent", portrait: "malakor", text: "Let the Starlit Throne test your mettle!", choices: [{ label: "Fight!", action: () => api.closeDialogue() }] };
      }
      if (f.vaelkorDefeated) {
        return {
          speaker: "Starlit Throne",
          role: "Heart of Obsidian Spire",
          portrait: "malakor",
          text: "Regent Vaelkor falls before the Starlit Throne. Decree the fate of the Ashen Realms:",
          choices: [
            {
              label: "Shatter the Ashen Crown in radiant light",
              tag: "Moral",
              tagClass: "moral-good",
              action: () => {
                api.changeMorality(25, "Shattered the Ashen Crown");
                api.finishEnding("shatter");
              }
            },
            {
              label: "Seal the Throne with an Oath of Balance",
              tag: "Fateful Choice",
              tagClass: "tactical",
              action: () => api.finishEnding("seal")
            },
            {
              label: "Seize the Ashen Crown & rule in dread",
              tag: "Moral",
              tagClass: "moral-evil",
              action: () => {
                api.changeMorality(-35, "Seized the Ashen Crown");
                api.finishEnding("crown");
              }
            }
          ]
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
          action: () => {
            f.vaelkorDefeated = true;
            api.changeMorality(15, "Radiant Cleansing");
            api.openDialogue("vaelkor");
          }
        });
      }
      if (state.morality <= -45) {
        choices.push({
          label: "[Dread Tyrant] Compel Vaelkor to kneel!",
          tag: "Evil Path",
          tagClass: "moral-evil",
          action: () => {
            f.vaelkorDefeated = true;
            api.changeMorality(-15, "Dominated Vaelkor");
            api.openDialogue("vaelkor");
          }
        });
      }
      choices.push({ label: "Prepare longer.", action: () => api.closeDialogue() });

      return {
        speaker: "Regent Vaelkor",
        role: "Ash Regent",
        portrait: "malakor",
        text:
          "So, the champion of Sunhaven reaches the Starlit Throne.\n" +
          (f.sterlingSecret === "fortified" ? "Captain Vey's shieldwall marches beside you. " : "") +
          (f.millOutcome === "truce" || f.millOutcome === "burned" ? "Vane's Redcloaks wear your colors. " : "") +
          (f.sq_beacon === "lit" ? "Your Ironpeak watchfire thinned my outer shades! " : "") +
          "\nWill you break the Ashen Crown, or wear it?",
        choices
      };
    }

    if (talkId === "ally_spire") {
      return { speaker: "Sworn Ally", role: "Spire Vanguard", portrait: "guard", text: "Engage Vaelkor and we strike alongside you!", choices: [{ label: "For the Realms!", action: () => api.closeDialogue() }] };
    }

    if (talkId === "sign_bastion") {
      return {
        speaker: "Sunhaven Realm Atlas",
        role: "6-Realm Directions",
        portrait: "guildmaster",
        text:
          "• NORTH: Ironpeak Crags (Collapsed Shaft & Watchfire)\n" +
          "• EAST: Eldermist Forest -> Obsidian Spire\n" +
          "• SOUTH: Riverwatch Weir -> Gloomfen Bog (East)\n" +
          "• WEST: Catacombs · Emerald rings are Safe Spots & Auto-Save anchors!",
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
            action: () => {
              api.restAtSafeSpot("Sunhaven Fountain");
              api.closeDialogue();
            }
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

    let title = "Warden of the Balance";
    let summary = "Through hard choices across all six realms, Sunhaven endured the ashen storm.";
    if (finalChoice === "crown" || state.morality <= -40) {
      title = tier.label === "Dread Tyrant" ? "Ashen Sovereign of Crownward" : "Lord of the Obsidian Crown";
      summary = "Under your iron grip, every realm from Ironpeak Crags to Gloomfen Bog kneels before the Starlit Throne.";
    } else if (finalChoice === "shatter" && state.morality >= 35) {
      title = "Radiant Paragon of Sunhaven";
      summary = "With the Ashen Crown shattered in blinding light, songs of your mercy ring across all six realms.";
    }

    const cards = [
      { title: "Soul & Alignment", body: `Final Morality: ${state.morality > 0 ? "+" : ""}${state.morality} (${tier.label}).` },
      { title: "Side Quests Completed", body: `Resolved ${completedSide} of ${sideQuests.length} regional side quests.` },
      { title: "Charter & Weir", body: `Charter: ${f.charter || "None"} · Riverwatch Weir: ${f.millOutcome || "Unsettled"}.` },
      { title: "Crags, Bog & Moonwell", body: `Shaft: ${f.sq_mineDone || "Untouched"} · Moonwell: ${f.shrine || "Untouched"} · Seer: ${f.sq_witchDone || "Untouched"}.` }
    ];

    return { title, summary, cards };
  }

  return {
    getAlignmentTier,
    getPriceMultiplier,
    getQuestHint,
    getQuestLists,
    getNPCQuestMarker,
    getDialogue,
    buildEpilogue
  };
})();
