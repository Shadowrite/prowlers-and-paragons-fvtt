# CHANGELOG

## F.2.1.1.a

+ __Added__: Added Effects Tab to Vehicle Sheet
+ __Added__: Make more descriptions rollable
+ __Fixed__: The text to enter Determination rank in the extra resolve field only shows up when Hardcoded automation is enabled

## F.2.1.1

+ __Fixed__: Resolve bar now adjusts to whether or not the overriden resolve value is being used.
+ __Fixed__: Resolve calculation no longer considers talents.
+ __Added__: Option to powers, to allow ignoring power rank towards Trait cap
+ __Fixed__: Made the hardcoded Power stuff more robust
+ __Added__: Allowed Pro/Cons and cost calculation on Gear
+ __Fixed__: Better Gear rolls
+ __Added__: Description by clicking names for Powers/Gears
+ __Fixed__: Better Resolve calculation
+ __Added__: Can change the Item Name to be used as the Power Name in settings
+ __Added__: Per power and global toggles to disable the hardcoded automation
+ __Removed__: Decrements on clearing packages
+ __Added__: Buttons to the package tab to increment or decrement all abilities or all talents at once for characters
+ __Deleted__: Pruned useless file

## F.2.1.0.a

- __Added__: Finished the Hide Actor Details implementation

## F.2.1.0

- __Removal__: Removed the vibeslopping guidelines from the project. Whatever it may have been, this fork is going to be human maintained (even if that human is grossly incompetent) going forward.
- __Added__: Hide Character name from rolls(Only applies to characters, not minions, vehicles or hqs). Options for hiding other details WIP.
- __Added__: Allow Editing Power Rank and Name from Character Sheet.
- __Added__: You can drag Condition and Power Items on Condition sheets to copy their effects.
- __Added__: Auto Computation of resolve, to some extent (you have to manually input additional resolve from Determination and some flaws in the options tab because the system should not assume specific powers and flaws, even if they are in the core book).
- __Added__: Global Trait Cap, plus option to override them per-character.
- __Added__: Option to override the Base Hero points available to character in sheet.
- __Fixed__: You can no longer drag items onto characters that they do not use. Additionally, Condition Items don't stack in character's items list.
- __Fixed__: List Headers are no longer draggable.
- __Fixed__: Fields that get autocomputed are disabled while the option to override them is unchecked.

## F.2.0.2.a

- __Fixed__: Replaced Zero Cost toggle with an "Allow-Non Positive" toggle to disable lower limit checks
- __Added__: Added an override toggle and integer field to override power value.
- __Added__: Allow Talents to be linked to powers (Needed for the Expertise Power)
- __Fixed__: Remove gridDistance and gridUnits from system.json
- __nothingburger__: replace round on halving with ceil (It's the same thing in this case, but minor change for absolute correctness' sake)

## F.2.0.2

- __Fixed__: Fixed Power Cost Calculation
- __Added__: Power Description roll now also includes effect descriptions
- __Fixed__: Fixed Label and better formatting

## 2.0.1

- fix power rolls with dice so nice


## 2.0.0

- fixes for compatibility with Foundry v14

- the system will no longer run on v12

## 1.7.0

- the sheet will now display the original unmodified value of an ability or talent that has been modified (like by an effect)

- the sheet will now highlight any ability or talent that has been modified (like by an effect)

- the inline description of a power on the play tab will now additionally display any pros and cons the power has

- added a verbose mode to calculating power costs that can be accessed through the console `game.actors.getName('Herald').calculateSpentPoints(verbose=true)`


## 1.6.0
- add toggle to display power description in play tab; clicking power description sends it to chat

- update item feature schema to allow negative cost

- add miscellaneous gear section to actor sheet

## 1.5.0
- fix minion description not persisting

- removed unused 'item' type of item

- add 'conditions' active effects to powers that can be applied to targets.

    - these can be added under the effects tab on powers
    - the 'opposedTrait' key will be replaced with the trait from an opposed roll
    - the 'rollModifier' key will apply a modifier to rolls (for penalties like Blind)

## 1.4.0

- Sheet portrait is now larger and respects aspect ratio

## 1.3.0

- Rerolling a roll will now update any rolls that opposed that roll with the new result

- add ui warning if you dismiss the trait selection dialog

- fix actor name not appearing on opposed rolls

- adds a notification if target fails to respond in an opposed roll

- added Psychic to power sources

## 1.2.0

- add rolled initiative game setting

- add traditional results game setting

- add sheet option to override Edge

- add game setting to reduce swinginess of rolls

- improve UI for default rank powers

## 1.1.0

- add UI notification to make the intent of temporary mode more clear

- add line in the readme about how pros and cons are implemented

- rework Powers UI a little to try to make how Pros and Cons are implemented more clear

- fix temporary outline for talents not appearing in temp. buffs mode

- foundry 13 compatability changes: refactor hooks, fix activeeffect creation. this version should work with both 12 and 13

- add Playwright and start adding test cases

- improve speed of package change

- fixed applying damage to minions


## 1.0.0

Initial release
