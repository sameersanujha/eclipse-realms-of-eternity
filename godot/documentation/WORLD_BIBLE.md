# World Bible — Elarion

## 1. Geography and connections

The world is one continuous map split into region scenes. Every border has at
least one walkable route; fast travel only shortcuts routes the player has walked.

```
                [ Dragon's Domain ]
                        |
   [ Frostpeak ] --- [ Eternal Kingdom ] --- [ Golden Expanse ]
        |                   |                        |
        |            [ Cursed Marsh ]          [ Undead Lands ]
        |                   |                        |
        +----------> [ Demon Realm ] <--------------+
                        |
                  [ Void Realm ]
```

| From | To | Route | Gate |
| --- | --- | --- | --- |
| Eternal Kingdom | Golden Expanse | East road through Bandit Crossroads | Chapter 2 complete |
| Eternal Kingdom | Frostpeak | Mountain pass north of the shrine | Chapter 3 complete |
| Frostpeak | Dragon's Domain | Skyfall Peak updraft | Wall-jump upgrade |
| Eternal Kingdom | Cursed Marsh | River Crossing, south | Chapter 5 complete |
| Cursed Marsh | Undead Lands | Sunken Ruins crypt | Chapter 6 start |
| Golden Expanse | Undead Lands | Buried Pyramid lower vault | Optional shortcut |
| Undead Lands | Demon Realm | Necromancer Tower rift | Chapter 7 start |
| Frostpeak | Demon Realm | Dwarven Mines deep lift | Optional shortcut |
| Demon Realm | Void Realm | Ashen Battlefield gate | Chapter 8 start |

## 2. Biome specification

| Biome | Palette | Hazards | Signature mechanic | Population |
| --- | --- | --- | --- | --- |
| Eternal Kingdom | Green, gold, warm wood | Falling branches, bandit ambush | Village defence events, tree puzzles | Slimes, wolves, goblins, bandits, trolls |
| Golden Expanse | Sand, ochre, turquoise | Heat (stamina drain), sandstorms, traps | Buried entrances revealed by wind | Scorpions, sand wraiths, scarabs, guardians |
| Frostpeak | White, blue, iron | Slippery ice, falling icicles, freezing zones | Breakable ice walls, wind currents | Ice wolves, frost golems, frozen knights |
| Undead Lands | Grey, bone, blood red | Cursed ground, respawning dead | Night-only encounters, ritual circles | Skeletons, zombies, ghosts, vampires, liches |
| Cursed Marsh | Olive, purple, sickly green | Poison water, disease | Moving platforms, toxic plants | Poison spiders, corrupted druids, witches |
| Demon Realm | Black, ember, crimson | Lava, falling rock | Destructible cover, invasion waves | Imps, hellhounds, demon knights, fire spirits |
| Void Realm | Violet, black, white | Gravity shifts, disappearing platforms | Teleport anchors, reality distortion | Void stalkers, rift creatures, cosmic horrors |
| Dragon's Domain | Slate, bronze, sky | Wind, long falls | Updrafts and roosts | Drakes, dragon knights, wyverns |

## 3. Location register (40 scenes at 1.0)

**Eternal Kingdom (8):** Greenheart Village, Eclipse Capital, Whispering Woods,
Ancient Tree Shrine, Bandit Crossroads, River Crossing, Forgotten Forest, Ancient
Guardian Sanctuary.

**Golden Expanse (6):** Sunscorch Desert, Merchant Oasis, Buried Pyramid, Lost Sand
City, Ancient Sun Temple, Desert Fortress.

**Frostpeak (6):** Frozen Citadel, Skyfall Peak, Dwarven Mines, Crystal Caverns,
Frozen Lake, Ice Guardian Temple.

**Undead Lands (6):** Undead Kingdom, Skeleton King's Keep, Haunted Graveyard,
Forgotten Crypt, Blood Moon Cathedral, Necromancer Tower.

**Cursed Marsh (6):** Corrupted Swamp, Witch's Hut, Sunken Ruins, Poison Lake,
Rotting Forest, Corrupted Nature Temple.

**Demon Realm (6):** Demon Wastes, Inferno Fortress, Lava Caves, Bloodfire Citadel,
Ashen Battlefield, Demon King's Throne.

**Void Realm (6):** Void Gate, Forgotten Sanctuary, Floating Islands, Fractured
City, Celestial Prison, Nexus Abyss.

**Dragon's Domain (4):** Dragon's Roost, Dragon Temple, Sunken Temple, Ancient
Dragon Graveyard.

## 4. Content density rule

No location ships with less than: one discoverable secret, one combat encounter
group, one readable inscription or codex entry, and one reason to return later
(gated chest, class-specific interaction, or quest hook). Empty traversal space
between landmarks is capped at ~12 seconds of running.

## 5. Settlement progression

Greenheart Village has three states: **Before the Fall** (M1–M7), **Occupied**
(chapter 1 mid), **Rebuilt** (post-chapter 2, player-funded). Each state changes
NPC placement, shop stock, ambient audio and available quests. Village upgrades are
the first real gold sink.

## 6. Fast travel and discovery

Waypoints unlock by walking to them. The world map shows discovered regions as
painted geography, undiscovered ones as parchment wash. Unexplored paths are
implied, never fabricated.
