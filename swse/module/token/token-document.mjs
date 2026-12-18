export class SWSETokenDocument extends TokenDocument {
    getBarAttribute(barName, options = {}) {
        // v14test26: computers have neither health nor shields, and a
        // token may have no actor; those bars are simply absent.
        if (!this.actor) return null;
        const attribute = options?.attribute ?? this[barName]?.attribute;
        if (attribute === "health" && !this.actor.system?.health) return null;
        if (attribute === "shields" && !this.actor.system?.shields) return null;
        this.actor.health;
        this.actor.shields;
        return super.getBarAttribute(barName, options);
    }
}
