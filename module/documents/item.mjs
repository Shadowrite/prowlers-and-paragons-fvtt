/**
 * Extend the basic Item with some very simple modifications.
 * @extends {Item}
 */

import { ArmorRoll, ProwlersRoll, WeaponRoll } from "../dice/prowlers-roll.mjs";
import { getActorsFromTargetedTokens } from '../helpers/tokens.mjs'
import { setupOpposedRoll } from '../helpers/rolls.mjs';

export class ProwlersParagonsItem extends Item {
  /**
   * Augment the basic Item data model with additional dynamic data.
   */
  prepareData() {
    // As with the actor class, items are documents that can have their data
    // preparation methods overridden (such as prepareBaseData()).
    super.prepareData();
  }

  getTrueName()
  {
    switch (this.type)
    {
      case 'power':
        return game.settings.get("prowlers-and-paragons", "useItemNameAsPowerName") ? this.name : this.system.shortDescription;
      default:
        return this.name;
    }
  }

  getAltName()
  {
    switch (this.type)
    {
      case 'power':
        return game.settings.get("prowlers-and-paragons", "useItemNameAsPowerName") ? this.system.shortDescription : this.name;
      default:
        return this.name;
    }
  }

  hardcodedAutomationStatus()
  {
    switch (this.type)
    {
      case 'power':
        return game.settings.get("prowlers-and-paragons", "useHardcodedAutomation") && !(this.system.do_not_automate);
      default:
        return this.name;
    }
  }

  /**
   * Prepare a data object which defines the data schema used by dice roll commands against this Item
   * @override
   */
  getRollData() {
    // Starts off by populating the roll data with a shallow copy of `this.system`
    const rollData = { ...this.system };

    // Quit early if there's no parent actor
    if (!this.actor) return rollData;

    // If present, add the actor's roll data
    rollData.actor = this.actor.getRollData();

    return rollData;
  }

  /**
   * Convert the actor document to a plain object.
   *
   * The built in `toObject()` method will ignore derived data when using Data Models.
   * This additional method will instead use the spread operator to return a simplified
   * version of the data.
   *
   * @returns {object} Plain object either via deepClone or the spread operator.
   */
  toPlainObject() {
    const result = { ...this };

    // Simplify system data.
    result.system = this.system.toPlainObject();

    // Add effects.
    result.effects = this.effects?.size > 0 ? this.effects.contents : [];

    return result;
  }

  async rollPower({speaker, rollMode, label, options}) {
    const powerOptions = {
      flavor: this.resolveLabel(label + `${(this.getTrueName() != "" && this.getTrueName() != this.getAltName()) ? ` [${this.getTrueName()}]` : ""}`, this.actor),
      speaker,
      rollMode,
      type: this.getAltName(),
      num_dice: this.actor.derived_power_ranks[this.id],
      conditionsToApply: this.effects.filter(e => e.isCondition()).map(e => e.toObject()),
      ...options
    }
    return ProwlersRoll.rollDialog(powerOptions);
  }

  async rollWeapon({speaker, rollMode, label, options}) {
    const martialArts = this.actor.items.filter(i => i.type === 'power' && i.getTrueName() === 'Martial Arts' && i.hardcodedAutomationStatus());
    const maVal = martialArts.length ? (this.actor.derived_power_ranks[martialArts.reduce(function(last, cur) {return (last.system.rank > cur.system.rank) ? last : cur}).id] ?? 1) : 1;

    const weaponOptions = {
      flavor: this.resolveLabel(label, this.actor),
      speaker,
      rollMode,
      type: this.name,
      weapon_traits: {ma: maVal, might: this.actor.system.abilities.might.value, agility: this.actor.system.abilities.agility.value},
      ranged: this.system.ranged,
      weapon_bonus: this.system.weapon_bonus,
      ...options
    }
    return WeaponRoll.rollDialog(weaponOptions);
  }

  rollArmor({speaker, rollMode, label, options}) {
    const armor = this.actor.items.filter(i => i.type === 'power' && i.getTrueName() === 'Armor' && i.hardcodedAutomationStatus());
    const armVal = armor.length ? (this.actor.derived_power_ranks[armor.reduce(function(last, cur) {return (last.system.rank > cur.system.rank) ? last : cur}).id] ?? 1) : 1;

    const armorOptions = {
      flavor: this.resolveLabel(label, this.actor),
      speaker,
      rollMode,
      type: this.name,
      armor_traits: {toughness: this.actor.system.abilities.toughness.value, armor: armVal },
      armor_bonus: this.system.armor_bonus,
      ...options
    }
    return ArmorRoll.rollDialog(armorOptions);
  }

  postDetailedDescription({speaker, rollMode, label, options})
  {
    const item = this;

    if(item.type === 'power' || item.type === 'armor' || item.type === 'weapon')
    {
      var message = item.system.description ?? '';
      message += (item.effects.contents.length > 0) ? '<br><hr>' : '';
      for(var itr=0; itr < item.effects.contents.length; itr++)
      {
        var effect = item.effects.contents[itr];
        var kind = effect.changes.find((e) => e.key === 'kind')?.value ?? 'effect';
        var effectColor = (kind === 'pro') ? "aaffaa" : (kind === 'con') ? "ffaaaa" : (kind === 'condition') ? "aaaaff" : (kind === 'effect') ? "bada55" : "c6c7c6";
        message += `<h6 style="padding: 4px; background: #${effectColor};">${effect.name} [<strong>${kind.toUpperCase()}</strong>]</h6>${effect.description ?? ''}`
      }
      return ChatMessage.create({
        speaker: speaker,
        rollMode: rollMode,
        flavor: label + `${(item.type === 'power') ? ((item.getTrueName() != "" && item.getTrueName() != this.getAltName()) ? ` [${item.getTrueName()}]` : "") : ""}`,
        content: message ?? '',
      });
    }
    return ChatMessage.create({
      speaker: speaker,
      rollMode: rollMode,
      flavor: label,
      content: item.system.description ?? '',
    });
  }

  // Just something to abstract getting the speaker data away from ChatMessage.getSpeaker() in cases we want to intercept it
  resolveSpeaker(actorData) {
    let speakerData = ChatMessage.getSpeaker(actorData);
    if(actorData.actor ? (actorData.actor.type == "character") : false)
    {
      switch(actorData.actor.system.hideActorDetails)
      {
        case 'nameonly':
        case 'all':
          speakerData.alias = "???";
          break;
        default:
      }
    }
    return speakerData;
  }

  resolveLabel(label, actor) {
    if(actor.type == "character")
    {
      switch(actor.system.hideActorDetails)
      {
        case 'traitsanditems':
        case 'all':
          label = "??????";
          break;
        default:
      }
    }
    return label;
  }

  /**
   * Handle clickable rolls.
   * @param {Event} event   The originating click event
   * @private
   */
  async roll(options) {
    const item = this;

    // Initialize chat data.
    const speaker = this.resolveSpeaker({ actor: this.actor });
    const rollMode = game.settings.get('core', 'rollMode');
    let label = `(${item.type}) ${this.getAltName()}`;

    options.trait = `powers.${item.id}`;

    if (options?.description) {
      return this.postDetailedDescription({speaker, rollMode, label, options});
    }
    if (options?.doOpposedRoll && getActorsFromTargetedTokens().length === 1) {
      const opposedRoll = await setupOpposedRoll(this.actor, this.getAltName());
      if (!opposedRoll) return;
      options = { ...options, ...opposedRoll };
    }
    // power/ability/talent rolls
    if(this.type === 'power') {
      return this.rollPower({speaker, rollMode, label, options});
    }
    // weapon roll
    if(this.type === 'weapon') {
      return this.rollWeapon({speaker, rollMode, label, options});
    }
    // armor roll
    if(this.type === 'armor') {
      return this.rollArmor({speaker, rollMode, label, options});
    }
    // If there's no roll data, send a chat message.
    if (!this.system.formula) {
      ChatMessage.create({
        speaker: speaker,
        rollMode: rollMode,
        flavor: label,
        content: item.system.description ?? '',
      });
    }
    // Otherwise, create a roll and send a chat message from it.
    else {
      // Retrieve roll data.
      const rollData = this.getRollData();
      const options = {
        flavor: label,
        speaker,
        rollMode,
        foo: 'bar',
        type: this.name,
        num_dice: rollData.formula
      }
      return ProwlersRoll.rollDialog(options);
    }
  }
}

Hooks.on("updateItem", (item, changes, options, userId) => {
  // Check if a toggleable power has been toggled
  if (changes?.system?.toggleActive !== undefined) {
    const newValue = changes.system.toggleActive;
    const activeEffects = item.effects.filter(effect => effect.transfer === true);  // effects from the power that affect the sheet

    activeEffects.forEach(effect => {
        effect.update({disabled: !newValue})
    });

    if (item.actor) {
      item.actor.prepareDerivedData();
    }
  }

  // Check if an item with charges has been updated
  if (changes?.system?.charges?.value !== undefined && item.system.hasCharges) {
    const maxCharges = item.system.charges.max;
    let newValue = changes.system.charges.value;

    // Ensure charges don't exceed max or go below 0
    if (maxCharges !== null && newValue > maxCharges) {
      newValue = maxCharges;
    }
    if (newValue < 0) {
      newValue = 0;
    }

    // Update the value if it needed correction
    if (newValue !== changes.system.charges.value) {
      item.update({"system.charges.value": newValue});
    }

    if (item.actor) {
      item.actor.prepareDerivedData();
    }
  }
});