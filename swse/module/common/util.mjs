#!/usr/bin/env node

import {SWSE} from "./config.mjs";
import {dieSize_vanilla, dieType} from "./constants.mjs";
import SWSEActor from "../actor/actor.mjs";
import {SWSEItem} from "../item/item.mjs";
import {meetsPrerequisites} from "../prerequisite.mjs";
import {DEFAULT_MODE_EFFECT, DEFAULT_MODIFICATION_EFFECT} from "./classDefaults.mjs";
import {getCompendium} from "../compendium/compendium-util.mjs";
import {makeAttack} from "../actor/attack/attackDelegate.mjs";
import {Attack} from "../actor/attack/attack.mjs";
import {createAttackMacro} from "../swse.mjs";

export function unique(value, index, self) {
    return self.indexOf(value) === index;
}
export function notEmpty(value, index, self) {
    return !!value;
}

export const range = (start, end, length = end - start + 1) =>
    Array.from({ length }, (_, i) => start + i)

export function resolveValueArray(values, actor, options) {
    if (!Array.isArray(values)) {
        values = [values];
    }
    let total = 0;
    let multiplier = 1;
    for (let value of values) {
        if (!value) {
            continue;
        }
        if (`${value}`.startsWith("\*")) {
            multiplier *= resolveExpression(value.substring(1, value.length), actor, options)
        } else if (`${value}`.startsWith("/")) {
            multiplier /= resolveExpression(value.substring(1, value.length), actor, options)
        } else {
            const result = resolveExpression(value, actor, options);
            if(typeof result !== 'number'){
                if(total === 0){
                    total = "";
                } else {
                    total += " + ";
                }
            }
            total += result;
        }
    }
    if(typeof total === 'number'){
        return total * multiplier;
    }
    return total + (multiplier === 1 ? "" : " * " + multiplier)
}


function resolveFunction(expression, func, actor) {
    let {deepestStart, deepestEnd, functionStart} = getDeepestParens(expression)
    let preceeding = expression.substring(0, deepestStart).trim();
    if (preceeding === func.name) {
        let payload = expression.substring(deepestStart + 1, deepestEnd);
        let toks = payload.split(",").map(a => resolveExpression(a.trim(), actor));
        return func.function(toks);
    }
}
const functions = [
    {name: "MAX", function: a => Math.max(...a)},
    {name: "MIN", function: a => Math.min(...a)}
];

function resolveFunctions(expression, deepestStart, deepestEnd, actor) {
    let result;
    let fName;
    for (let func of functions) {
        result = resolveFunction(expression, func, actor);
        fName = func.name;
        if (!isNaN(result)) {
            return result;
        }
    }
}

function getDeepestParens(expression) {
    let depth = 0;
    let deepest = 0;
    let deepestStart = 0;
    let deepestEnd = 0;
    for (let index = 0; index < expression.length; index++) {
        if (expression.charAt(index) === "(") {
            depth++;
            if (depth > deepest) {
                deepest = depth;
                deepestStart = index;
            }
        } else if (expression.charAt(index) === ")") {
            depth--;
        }
    }


    for (let index = deepestStart+1; index < expression.length; index++) {
        if (expression.charAt(index) === ")") {
            deepestEnd = index;
            break;
        }
    }

    let functionStart = deepestStart;
    while(expression.charAt(functionStart - 1).match(/[a-zA-Z]/i)){
        functionStart--;
    }

    return {deepestStart, deepestEnd, functionStart};

}

/**
 *
 * @param expression
 * @param actor {SWSEActor}
 */
function resolveParensAndFunctions(expression, actor) {
    let {deepestStart, deepestEnd, functionStart} = getDeepestParens(expression);
    if (deepestStart > deepestEnd) {
        return;
    }

    let resolvedSubExpression = functionStart === deepestStart ? resolveExpression(expression.substring(deepestStart + 1, deepestEnd), actor)
        : resolveFunctions(expression.substring(functionStart, deepestEnd+1), deepestStart, deepestEnd, actor)

    let result = expression.substring(0, functionStart) + resolvedSubExpression + expression.substring(deepestEnd + 1);

    return resolveExpression(result, actor);
}

function resolveComparativeExpression(expression, actor) {
    let raw = expression.replace(/>/g, " > ").replace(/</g, " < ").replace(/=/g, " = ")
    let holder = null;
    while (raw !== holder) {
        holder = raw;
        raw = raw.replace(/  /g, " ");
    }
    let toks = raw.trim().split(" ");
    if (toks.length !== 3) {
        console.error("this kind of expression only accepts 2 terms and an operator");
    }

    for (let i = 1; i < toks.length; i++) {
        if (toks[i] === ">" || toks[i] === "<" || toks[i] === "=") {
            const first = resolveExpression(toks[i - 1], actor);
            const second = resolveExpression(toks[i + 1], actor);
            if (toks[i] === ">") {
                return first > second
            } else if (toks[i] === "<") {
                return first < second
            }
            return first === second
        }
    }
}

function resolveMultiplicativeExpression(expression, actor) {
    let raw = expression.replace(/\*/g, " * ").replace(/\//g, " / ").replace(/\+/g, " + ").replace(/-/g, " - ")
    let holder = null;
    while (raw !== holder) {
        holder = raw;
        raw = raw.replace(/  /g, " ");
    }
    let toks = raw.trim().split(" ");

    for (let i = 1; i < toks.length; i++) {
        if (toks[i] === "*" || toks[i] === "x" || toks[i] === "/") {
            if (toks[i + 1] === "-") {
                toks[i + 1] = "-" + toks[i + 2];
                toks[i + 2] = "";
            }
            const first = resolveExpression(toks[i - 1], actor);
            const second = resolveExpression(toks[i + 1], actor);

            if (!isNaN(first) && !isNaN(second)) {
                if (toks[i] === "*" || toks[i] === "x") {
                    toks[i] = first * second;
                } else {
                    toks[i] = first / second;
                }
                toks[i - 1] = "";
                toks[i + 1] = "";
                return resolveExpression(toks.join(""), actor)
            }
            return expression;
        }
    }
}

function add(first, second) {
    if(!isNaN(first) && !isNaN(second) ){
        return toNumber(first) + toNumber(second);
    }
    return `${first} + ${second}`;
}

function sub(first, second) {
    if(!isNaN(first) && !isNaN(second) ){
        return toNumber(first) - toNumber(second);
    }
    return `${first} - ${second}`;
}

function resolveAdditiveExpression(expression, actor) {
    let raw = expression.replace(/\+/g, " + ").replace(/-/g, " - ")
    let holder = null;
    while (raw !== holder) {
        holder = raw;
        raw = raw.replace(/ +/g, " ");
    }
    let tokens = raw.trim().split(" ");
    if (tokens[0] === "-") {
        tokens[1] = "-" + tokens[1];
        tokens[0] = "";
    }
    //
    // if (tokens[0] === "+") {
    //     tokens[0] = "";
    // }

    for (let i = 0; i < tokens.length; i++) {
        if (tokens[i] === "+" || tokens[i] === "-") {
            if (tokens[i + 1] === "-") {
                tokens[i + 1] = "-" + tokens[i + 2];
                tokens[i + 2] = "";
            }
            const first = resolveExpression(tokens[i - 1], actor);
            const second = resolveExpression(tokens[i + 1], actor);
            if (tokens[i] === "+") {
                tokens[i] = add(first, second);
            } else {
                tokens[i] = sub(first, second);
            }
            tokens[i - 1] = "";
            tokens[i + 1] = "";
            const reduced = tokens.join("");
            if(expression === reduced){
                return reduced;
            }
            return resolveExpression(reduced, actor)
        }
    }
}

/**
 *
 * @param expression
 * @param actor {SWSEActor}
 */
export function resolveExpression(expression, actor) {
    if (!expression) {
        return 0;
    }
    if (typeof expression === 'object') {
        return resolveExpression(expression.value, actor);
    }
    if (typeof expression === "number") {
        return expression;
    }
    if (expression.includes("(")) {
        return resolveParensAndFunctions(expression, actor);
    }

    //exponents would be evaluated here if we wanted to do that.

    if (expression.includes("*")) {
        return resolveMultiplicativeExpression(expression, actor);
    }

    if (expression.includes("+") || expression.substring(1).includes("-")) {
        return resolveAdditiveExpression(expression, actor);
    }

    if (expression.includes(">") || expression.includes("<") || expression.includes("=")) {
        return resolveComparativeExpression(expression, actor);
    }

    if (typeof expression === "string") {
        if (expression.startsWith("@")) {
            if(!!actor){
                let variable = getVariableFromActorData(actor, expression);
                if (variable !== undefined) {
                    return resolveExpression(variable, actor);
                }
            }
            return expression;
        } else if(diePattern.test(expression)){
            return expression;
        }else {
            return toNumber(expression);
        }
    }

}

export function getVariableFromActorData(swseActor, variableName) {
    if (!swseActor?.resolvedVariables) {
        return undefined;
    }

    let value = swseActor.resolvedVariables?.get(variableName);

    if(value === undefined){
        let fnct = swseActor.formulaFunctions?.get(variableName);
        if(fnct){

            value = fnct(swseActor);
        }
    }
    if (value === undefined) {
        console.warn("could not find " + variableName, swseActor.resolvedVariables);
    }
    return value;
}

/**
 *
 * @param types {[string]}
 * @param items {[SWSEItem]}
 * @returns {[SWSEItem]}
 * @deprecated
 */

export function filterItemsByTypes(items, types) {
    let filtered = [];
    for(let type of types){
        for (let item of items) {
            if (type === item.type) {
                filtered.push(item);
            }
        }
    }
    return filtered;
}

export function getBonusString(atkBonus) {
    const stringify = `${atkBonus}`;
    if (stringify === "0" || stringify === "") {
        return "";
    }
    if (stringify.startsWith("-") || stringify.startsWith("+")) {
        return stringify;
    }
    return `+${atkBonus}`
}

export function getLongKey(key) {
    switch (key) {
        case 'str':
            return 'strength';
        case 'dex':
            return 'dexterity';
        case 'con':
            return 'constitution';
        case 'int':
            return 'intelligence';
        case 'wis':
            return 'wisdom';
        case 'cha':
            return 'charisma';
    }
    return undefined;
}

/**
 *
 * @param {string} attributeName
 */
export function toShortAttribute(attributeName) {
    switch (attributeName.toLowerCase()) {
        case 'strength':
        case 'str':
            return 'STR';
        case 'dexterity':
        case 'dex':
            return 'DEX';
        case 'constitution':
        case 'con':
            return 'CON';
        case 'wisdom':
        case 'wis':
            return 'WIS';
        case 'intelligence':
        case 'int':
            return 'INT';
        case 'charisma':
        case 'cha':
            return 'CHA';
    }
}


/**
 *
 * @param die {string}
 * @param bonus {number}
 * @returns {string}
 */
export function increaseDieType(die, bonus = 0) {
    let size;
    let quantity;
    die = `${die}`;
    if (die === "1") {
        quantity = "1"
        size = "1"
    } else if (die.includes("d")) {
        let toks = die.split("d");
        quantity = toks[0].trim();
        size = toks[1].trim();
    }
    let index = dieType.indexOf(`${size}`);
    if (index === -1) {
        return "0";
    }
    size = dieType[index + bonus];
    if (size === "1") {
        return quantity;
    }
    return `${quantity}d${size}` || "0";
}

function getDieSizeArray() {
    return dieSize_vanilla; //dieSize TODO add alternate die arrays
}

/**
 *
 * @param die {string}
 * @param bonus {number}
 * @returns {string}
 */
export function increaseDieSize(die, bonus) {
    const dieSizeArray = getDieSizeArray()

    let index = dieSizeArray.indexOf(`${die}`);
    if (index === -1) {
        // v14test52: a well-formed die outside the vanilla table (e.g.
        // Gargantuan 2d6 / Colossal 2d8 unarmed) is unchanged at bonus 0,
        // not erased to "0". Nonzero off-table progression is not invented.
        return !bonus && /^\d+(d\d+)?$/.test(`${die}`) ? `${die}` : "0";
    }
    return dieSizeArray[index + bonus] || "0";
}


/**
 *
 * @param roll {Roll}
 * @param dieSizeAdjustment {number}
 * @returns {Roll}
 */
export function adjustDieSize(roll, dieSizeAdjustment){
    let index = dieType.indexOf(`${roll.dice[0].faces}`);
    roll.dice[0].faces = parseInt(dieType[index + dieSizeAdjustment] )|| 1;
    return Roll.fromTerms(roll.terms);
}

export function toBoolean(value) {
    if (typeof value === "undefined") {
        return false;
    }
    if (value.value) {
        return toBoolean(value.value)
    }
    if (typeof value === "boolean") {
        return value;
    }

    if (typeof value === "number") {
        return value > 0;
    }

    return value.toLowerCase() === "true" || value.toLowerCase() === "t";

}

export function toNumber(value) {
    if (Array.isArray(value)) {
        return value.reduce((a, b) => toNumber(a) + toNumber(b), 0)
    }

    if (typeof value === "undefined" || value === null) {
        return 0;
    }
    if (typeof value === "object") {
        return toNumber(value.value)
    }
    if (typeof value === "boolean") {
        return value ? 1 : 0;
    }

    if (typeof value === "number") {
        return value;
    }


    let number = parseInt(value);
    if (isNaN(number)) {
        return value;
    }

    return number;
}

// v14test61: the condition track's last step (OUT: helpless/unconscious/
// disabled) carries no numeric penalty (core pp.148-149), and the numeric
// steps are stored as strings ("-1" .. "-10"). Maths sites use this, never
// the raw track label; toNumber itself keeps its string pass-through.
export function conditionModifier(condition) {
    const modifier = toNumber(condition ?? 0);
    return typeof modifier === "number" ? modifier : 0;
}

export function resolveAttackRange(effectiveRange, distance, accurate, inaccurate) {
    let range = SWSE.Combat.range[effectiveRange];
    if (!range) {
        return 0;
    }

    //TODO add homebrew option for a range multiplier here

    let resolvedRange = Object.entries(range).filter(entry => entry[1].low <= distance && entry[1].high >= distance)[0]?.[0];

    // v14test63: official errata (pp.126-127) remove only the short-range
    // penalty for an accurate weapon; the band stays Short, so no
    // point-blank benefits are granted (the penalty itself is applied in
    // Attack.rangePenalty / getRangeModifierBlock). No band = out of
    // range, matching the targeted-card resolver instead of throwing.
    if (!resolvedRange) {
        return "out of range";
    }

    if (resolvedRange === 'long' && inaccurate) {
        return "out of range";
    }

    return resolvedRange;
}

export function handleExclusiveSelect(e, selects) {
    let selected = {};
    for (let select of selects) {
        for (let o of select.options) {
            o.disabled = false
        }

        if (select.value) {
            selected[select.id] = select.value;
        }
    }
    for (let select of selects) {
        for (let entry of Object.entries(selected)) {
            if (select.id !== entry[0]) {
                for (let o of select.options) {
                    if (o.value === entry[1]) {
                        o.disabled = true
                    }
                }
            }
        }
    }
}


function explodeAttackKey(attackKey) {
    const toks = attackKey.split(":")

    let doubleAttack = toks.includes("DOUBLE_ATTACK");
    let tripleAttack = toks.includes("TRIPLE_ATTACK");
    let standardAttack = !toks.includes("BEAST_ATTACK");
    return {doubleAttack, tripleAttack, standardAttack}
}

export function handleAttackSelect(selects) {
    let selectedValues = [];

    let hasStandard = false;
    let hasDoubleAttack = false;
    let hasTripleAttack = false;

    for (let select of selects) {
        for (let o of select.options) {
            o.disabled = false
        }

        if (!select.value || select.value === "--") {
            continue;
        }
        selectedValues.push( select.value);

        let selected = explodeAttackKey(select.value)
        if (selected.standardAttack) {
            hasStandard = true;
        }
        if (selected.doubleAttack) {
            hasDoubleAttack = true;
        }
        if (selected.tripleAttack) {
            hasTripleAttack = true;
        }
    }

    function shouldDisableDoubleAttack(attackFromOption, selectedAttack) {
        return explodeAttackKey(attackFromOption).doubleAttack &&
            (!hasStandard || (hasDoubleAttack && !explodeAttackKey(selectedAttack).doubleAttack));
    }

    function shouldDisableTripleAttack(attackFromOption, selectedAttack) {
        return explodeAttackKey(attackFromOption).tripleAttack &&
            (!hasDoubleAttack || (hasTripleAttack && !explodeAttackKey(selectedAttack).tripleAttack) || explodeAttackKey(selectedAttack).doubleAttack);
    }

//disable options in other selects that match a selected select
    for (let select of selects) {
        let selectedAttack = select.value;
        for (let o of select.options) {
            let attackFromOption = o.value
            if (attackFromOption === "--" || o.selected) {
                continue;
            }
            if (selectedValues.includes( attackFromOption)
                || shouldDisableDoubleAttack(attackFromOption, selectedAttack)
                || shouldDisableTripleAttack(attackFromOption, selectedAttack)
            ) {
                o.disabled = true
            }
        }

    }
}

export function getOrdinal(i) {
    switch (i) {
        case 1:
            return "primary";
        case 2:
            return "secondary";
        case 3:
            return "tertiary";
        case 4:
            return "quaternary";
        case 5:
            return "quinary";
        case "swse-x":
            return "senary";
        case 7:
            return "septenary";
        case 8:
            return "octonary";
        case 9:
            return "nonary";
        case 10:
            return "denary";
    }
    return `${i}`
}

/**
 * Extracts and returns the result of a d20 roll from a given roll object.
 *
 * @param {Object} roll - The roll object containing roll terms and results.
 * @return {number} The result of the first d20 roll found within the roll object.
 */
export function d20Result(roll) {
    let term = roll.terms.find(term => term.faces === 20);
    return term.results[0].result;
}

export function getAttackRange(range, isAccurate, isInaccurate, actor) {
    let targets = Array.from(game.user.targets); //get targeted tokens

    let sources = Object.values(canvas.tokens.controlled).filter(token => token.document.actorId === (actor._id || actor.id)) || []; //get selected tokens of this actor
    if (sources.length === 0) {
        sources = canvas.tokens.placeables.filter(token => token.document.actorId === (actor?._id || actor?.id)) || [];
    }

    let attackRange;
    if (sources.length > 0 && targets.length > 0) {
        if (sources.length > 1 || targets.length > 1) {
            console.warn("found too many selected targets or resolved too many sources");
        }
        let source = sources[0];
        let target = targets[0];
        let distance = getTokenDistanceInSquares(source, target)

        attackRange = resolveAttackRange(range, distance, isAccurate, isInaccurate)
    }
    return attackRange;
}

export function getTokenDistanceInSquares(source, target) {
    if(!target.transform){
        target = target.document
    }
    let squareSize = source.scene.dimensions.size;

    // v14test70 (T2, Matt ruling 2026-12-18): distance is measured from the
    // CENTRE of each token (centre-to-centre; multi-square tokens measure
    // from their footprint centre), replacing the old top-left Chebyshev
    // reading. Counting follows the book (p.158): every diagonal counts 2,
    // so the square total is dx + dy. Cover/sight tests are unchanged
    // (book corner/any-point tests, pp.157-160).
    let sourceWidth = source.document?.width ?? 1;
    let sourceHeight = source.document?.height ?? 1;
    let targetWidth = target.document?.width ?? target.width ?? 1;
    let targetHeight = target.document?.height ?? target.height ?? 1;
    let xDiff = Math.round(Math.abs((source.x + sourceWidth * squareSize / 2) - (target.x + targetWidth * squareSize / 2)) / squareSize);
    let yDiff = Math.round(Math.abs((source.y + sourceHeight * squareSize / 2) - (target.y + targetHeight * squareSize / 2)) / squareSize);

    return xDiff + yDiff;
}

// v14 CONST.ACTIVE_EFFECT_CHANGE_TYPES is {add:20,...} (priorities), not uppercase ids.
// Stored SWSE changes may carry legacy numeric mode, v14 string type, or neither.
export function changeTypeOf(value) {
    if (typeof value?.type === "string" && value.type) return value.type.toLowerCase();
    return ({0:"custom",1:"multiply",2:"add",3:"downgrade",4:"upgrade",5:"override",6:"swse-x"})[value?.mode] ?? "add";
}
const ATTRIBUTE_RESOLUTION_ORDER = ["add", "downgrade", "upgrade", "multiply", "override", "swse-x"];

const quantityPattern = new RegExp('(.+):(.+)');
const diePattern = new RegExp('(\\d+)d(\\d+)x?(\\d?)');

function resolveValue(a) {
    if(a === undefined){
        return [];
    }
    if(Array.isArray(a)){
        let values = [];
        for(const b of a){
            values.push(...resolveValue(b));
        }
        return values;
    }
    a = !!a.value ? a.value : a;
    // if(typeof a === 'number'){
    //     return [{value:a}]
    // }
    if (typeof a !== 'string') {
        return [{value: a}]
    }
    const toks = a.replace(/-/g, " - ").replace(/\+/g, " + ").split(" ")

    let results = [];

    let negMult = 1;
    for (const tok of toks) {
        if('-' === tok){
            negMult = -1;
            continue;
        }
        if('+' === tok || "" === tok){
            continue;
        }
        if(tok.includes("/")){
            results.push({value:tok});
        } else if (quantityPattern.test(tok)) {
            let result = quantityPattern.exec(tok);
            let resolved = resolveValue(result[2])
            resolved.forEach(res => res.item = result[1])
            results.push(...resolved)
            negMult = 1
        } else if (diePattern.test(tok)) {
            let result = diePattern.exec(tok);
            const multiplier = !!result[3] ? toNumber(result[3]) : undefined;
            const items = {value: negMult*toNumber(result[1]), sides: toNumber(result[2])};
            if(multiplier){
                items.multiplier = multiplier
            }
            results.push(items)
            negMult = 1
        } else {
            const num = toNumber(tok);
            if(typeof num === 'number'){
                results.push({value: negMult*num})
            } else {
                results.push({value:num})
            }
            negMult = 1
        }
    }
    return results;
}

function addValues(a, b) {
    let terms = resolveValue(a);
    terms.push(...resolveValue(b));

    let summedTerms = [];
    for (const term of terms) {
        const groupId = term.item || "default"
        const i = typeof term.value === 'string' && term.value.startsWith("@") ? -1 : term.sides || 0;
        const j = term.multiplier || 0;
        summedTerms[groupId] = summedTerms[groupId] || [];
        let group = summedTerms[groupId];
        group[i] = group[i] || [];

        let sum = group[i][j] || (typeof term.value === "number" ? 0 : "");
        if(typeof sum === 'string' && sum.length > 0 && `${term.value}`.startsWith("@")){
            sum += " + "
        }
        if(typeof sum === 'number' && isNaN(term.value)){
            continue; //TODO when this happens this should sort the string terms and numeric terms and reformat, for now i'll do this to fix equipment weight
        }
        group[i][j] = sum + term.value;
    }

    let singleResponse = true;
    let responses = [];

    for(let summedTerm of Object.entries(summedTerms)){
        if(summedTerm[0] !== 'default'){
            singleResponse = false;
        }
        const currentTerm = summedTerm[1];
        let response = currentTerm.length ===1 && typeof currentTerm[0][0] === 'number'? 0 : "";

        for(let i = currentTerm.length-1; i>-2; i--){
            if(!currentTerm[i]){
                continue;
            }


            for(let j = currentTerm[i].length-1; j > -1; j--){
                if(!currentTerm[i][j]){
                    continue;
                }
                if(!(typeof currentTerm[i][j] === "number" && typeof response === "number") && !!response){
                    response += " + "
                }
                response+=currentTerm[i][j];
                if( i>0){
                    response += `d${i}`;
                }
                if( j>0){
                    response += `x${j}`;
                }
                if(summedTerm[0] !== 'default'){
                    response = summedTerm[0] + ":" + response;
                }
            }
        }

        if(response !== null && response !== undefined){
            responses.push(response)
        }
    }


    if(singleResponse){
        return responses[0];
    }
    if(responses.length > 1){
        responses = responses.filter(response => response !== 0);
    }
return responses;
}

function multiplyValues(currentValue, multiplier) {
    multiplier = parseInt(multiplier);
    let terms = resolveValue(currentValue);

    let summedTerms = [];
    for (const term of terms) {
        const groupId = term.item || "default"
        const i = typeof term.value === 'string' && term.value.startsWith("@") ? -1 : term.sides || 0;
        const j = term.multiplier || 0;
        summedTerms[groupId] = summedTerms[groupId] || [];
        let group = summedTerms[groupId];
        group[i] = group[i] || [];

        let sum = group[i][j] || (typeof term.value === "number" ? 0 : "");
        if(typeof sum === 'string' && sum.length > 0 && term.value.startsWith("@")){
            sum += " + "
        }
        group[i][j] = sum + term.value;
    }

    let singleResponse = true;
    let responses = [];

    for(let summedTerm of Object.entries(summedTerms)){
        if(summedTerm[0] !== 'default'){
            singleResponse = false;
        }
        const currentTerm = summedTerm[1];
        let response = currentTerm.length ===1 && typeof currentTerm[0][0] === 'number'? 0 : "";

        for(let i = currentTerm.length-1; i>-2; i--){
            if(!currentTerm[i]){
                continue;
            }
            if(i < currentTerm.length-1){
                response += " + "
            }

            for(let j = currentTerm[i].length-1; j > -1; j--){
                if(!currentTerm[i][j]){
                    continue;
                }
                if(typeof currentTerm[i][j] === 'number' && typeof multiplier === 'number'){
                    response+=currentTerm[i][j] * multiplier;
                } else {
                    response+=currentTerm[i][j];
                }
                if( i>0){
                    response += `d${i}`;
                }
                if( j>0){
                    response += `x${j}`;
                }
                if(summedTerm[0] !== 'default'){
                    response = summedTerm[0] + ":" + response;
                }
            }
        }

        if(response !== undefined && response !== null){
            responses.push(response)
        }
    }


    if(singleResponse){
        return responses[0];
    }
    return responses;
}

function reduceValue(terms) {
    let response = 0;
    for (const term of terms) {
        const i = term.sides || 1;
        response += i * term.value;
    }
    return response;
}

function downgradeValues(a, b) {
    let aReduced = reduceValue(resolveValue(a));
    let bReduced = reduceValue(resolveValue(b));
    if(aReduced === Math.min(aReduced, bReduced))
    {return a}return b;
}
function upgradeValues(a, b) {
    let aReduced = reduceValue(resolveValue(a));
    let bReduced = reduceValue(resolveValue(b));
    if(aReduced === Math.max(aReduced, bReduced))
    {return a}return b;
}

export function resolveExpressionReduce(values, actor) {
    const resolutionSorting = {};
    for (const value of values) {
        const priority = value.priority || 1;
        resolutionSorting[priority] = resolutionSorting[priority] || {};
        const mode = changeTypeOf(value);
        resolutionSorting[priority][mode] = resolutionSorting[priority][mode] || [];
        value.value = resolveExpression(value, actor)
        resolutionSorting[priority][mode].push(value)
    }

    let currentValue = 0;
    // v14test46: priority keys are strings; default sort is lexicographic
    // ("10" before "2"), so order them numerically.
    let priorities = Object.keys(resolutionSorting).sort((a, b) => a - b);
    for (const priority of priorities) {
        let z = resolutionSorting[priority];
        for (const mode of ATTRIBUTE_RESOLUTION_ORDER) {
            for (const value of z[mode] || []) {
                switch (mode) {
                    case "add":
                        currentValue = addValues(currentValue, value.value);
                        break;
                    case "downgrade":
                        currentValue = downgradeValues(currentValue, value.value);
                        break;
                    case "upgrade":
                        currentValue = upgradeValues(currentValue, value.value);
                        break;
                    case "multiply":
                        currentValue = multiplyValues(currentValue, value.value);
                        break;
                    case "override":
                        currentValue = value.value;
                        break;
                    case "swse-x":
                        currentValue += " X "+value.value;
                        break;
                }
            }
        }
    }
    return currentValue;
}

function getValueSize(value) {
    if (typeof value === 'string' && value.includes("d")) {
        let toks = value.split("d")
        return toNumber(toks[0]) * toNumber(toks[1]);
    } else {
        return toNumber(value);
    }
}

function maxValue(values, actor) {
    return values.map(attr => resolveValueArray(attr.value, actor)).reduce((a, b) => {
        if (a === undefined) return b;
        const aSize = getValueSize(a);
        const bSize = getValueSize(b);
        return aSize > bSize ? a : b;
    }, undefined);
}

function minValue(values, actor) {
    return values.map(attr => resolveValueArray(attr.value, actor)).reduce((a, b) => {
        if (a === undefined) return b;
        const aSize = getValueSize(a);
        const bSize = getValueSize(b);
        return aSize < bSize ? a : b;
    }, undefined);
}

function resolveValuesReduce(values, actor) {
        const resolutionSorting = {};
        for (const value of values) {
            const priority = value.priority || 1;
            resolutionSorting[priority] = resolutionSorting[priority] || {};
            const mode = changeTypeOf(value);
            resolutionSorting[priority][mode] = resolutionSorting[priority][mode] || [];
            resolutionSorting[priority][mode].push(value)
        }

        let currentValue = [];
        let priorities = Object.keys(resolutionSorting).sort((a, b) => a - b);
        let lastPriority;
        for (const priority of priorities) {
            let z = resolutionSorting[priority];
            for (const mode of ATTRIBUTE_RESOLUTION_ORDER) {
                for (const value of z[mode] || []) {
                    if(mode === "override"){
                        if(!lastPriority || Number(lastPriority) < Number(priority)) {
                            currentValue = [];
                        }

                    }
                    currentValue.push(value.value);
                    lastPriority = priority;
                }
            }
        }
        return currentValue;
}

export function reduceArray(reduce, values, actor) {
    if (!reduce) {
        return values || [];
    }
    
    if(Array.isArray(reduce)){
        if ( !reduce.includes("MAPPED")) {
            for (let r of reduce) {
                values = reduceArray(r, values, actor);
            }
            return values;
        } else {
            let reduction = {};
            for (let r of reduce) {
                reduction[r] = reduceArray(r, values, actor);
            }
            return reduction;
        }
    }

    if (!Array.isArray(values)) {
        values = [values];
    }

    if (typeof reduce === "string") {
        reduce = reduce.toUpperCase();
    }

    switch (reduce) {
        case "EXPRESSION":
        case "SUM":
            return resolveExpressionReduce(values, actor);
        case "AND":
            return values.map(attr => toBoolean(attr.value)).reduce((a, b) => a && b, true);
        case "OR":
            return values.map(attr => toBoolean(attr.value)).reduce((a, b) => a || b, false);
        case "MAX":
            return maxValue(values, actor);
        case "MIN":
            return minValue(values, actor);
        case "FIRST":
            let map = values.map(attr => !attr ? null : attr.value);
            if (map.length > 0) {
                return map[0];
            }
            return undefined;
        case "VALUES":
            return resolveValuesReduce(values, actor);
        case "VALUES_TO_LOWERCASE":
            // v14test24: core v14 may deserialize an entered change value
            // as JSON (number 1, not "1"); string-only reducers threw on
            // the actor sheet's attack preview for a toHitModifier mod.
            return values.map(attr => String(attr.value ?? "").toLowerCase());
        case "VALUES_WITH_MODIFIERS":
            return values.map(attr => {
                const toks = String(attr.value ?? "").split("|")
                return {value: toks[0], modifiers: parseModifiers(toks.length > 1 ? toks.slice(1) : []), source: attr.sourceString};
            });
        case "UNIQUE":
            return values.filter(unique);
        case "NUMERIC_VALUES":
            return values.map(attr => toNumber(attr.value));
        case "SUMMARY":
            let summary = "";
            values.forEach(value => summary += `${value.sourceString}: ${value.value};  `)
            return summary;
        case "MAPPED":
            return values;
        case "COUNT":
            return values.length;
        default:
            return values.map(attr => attr.value).reduce(reduce, "");
    }
}

/**
 * Parses a list of tokens to extract and return an array of modifiers.
 *
 * @param {Array} tokens - An array of tokens to parse for modifiers. This may be an empty array or null.
 * @return {Array} An array containing the extracted modifiers. Returns an empty array if no modifiers are found or the input is invalid.
 */
export function parseModifiers(tokens) {
    if(!tokens || tokens.length === 0) return [];

    const modifiers = [];

    for (const token of tokens) {
        let toks = token.split(":")
        switch (toks[0].toLowerCase()) {
            case "prerequisite":
            case "prereq":
            case "p":
                modifiers.push({modType: "prerequisite", type: toks[1], requirement: toks[2]});
                break;
            case "ammunition":
            case "ammo":
            case "a":
                //where the standardized ammo parsing will go
                break;
            case "type":
            case "t":
                modifiers.push({modType: "type", type: toks[1]});
                break;
        }
    }

    return modifiers;
}


export function getEntityFromCompendiums(type, id) {
    let packs = game.packs.filter(pack => pack.metadata.type === type);

    for (let pack of packs) {
        //let index = await pack.getIndex();
        let entity = pack.get(id)///.find(thing => thing._id === id);

        //let entity = await pack.getDocument(id)
        if (entity) {
            return entity;
        }
    }
}

/**
 *
 * @param args [[string]]
 */
export function innerJoin(...args) {
    let response = args[0];
    for (let i = 1; i < args.length; i++) {
        response = response.filter(r => args[i].includes(r))
    }
    return response;
}

/**
 *
 * @param args [[string]]
 */
export function fullJoin(...args) {
    let response = args[0];
    for (let i = 1; i < args.length; i++) {
        response = response.concat(args[i]);
    }
    return response;
}


/**
 * accepts an actor, item, or effect.  returns embeded entities that may have changes.
 * @param entity
 * @param type
 * @returns {SWSEItem[]}
 */
export function equippedItems(entity, type = null) {
    if (!entity.items) {
        return [];
    } else {
        return entity.items.filter(item => !!item.system.equipped && (!type || item.type === type));
    }
}
/**
 * these types are always inherited by actors if they meet prerequisites.
 * @type {string[]}
 */
// v14test70 (T16, Matt ruling 2026-12-18): this is also how a species'
// Conditional Bonus Feat is expressed — a trait gated by a prerequisite
// (e.g. TRAINED SKILL). Because inheritance is re-evaluated on every
// prepare, the grant is fully AUTOMATIC and BIDIRECTIONAL, as ruled:
// meet the qualification later (Skill Training, Int increase) and the
// feat's benefits switch on; lose the qualification and they switch off.
const CONDITIONALLY_INHERITABLE_TYPES = [ "trait"];
const ALWAYS_INHERITABLE_TYPES = ["background", "destiny", "class", "forcePower", "forceSecret", "forceTechnique", "affiliation", "forceRegimen", "species", "vehicleBaseType", "beastAttack",
    "beastSense",
    "beastType",
    "beastQuality", "feat", "talent"];

export function inheritableItems(actor, options={}) {
    let fn = () => {
        let possibleInheritableItems = actor.itemsWithTypes(CONDITIONALLY_INHERITABLE_TYPES);
        let actualInheritable = equippedItems(actor);
        actualInheritable.push(...actor.itemsWithTypes(ALWAYS_INHERITABLE_TYPES));

        possibleInheritableItems = possibleInheritableItems.filter(item => {
            if(!item.system.prerequisite){
                actualInheritable.push(item)
                return false;
            }
            return true;
        });

        let shouldRetry = possibleInheritableItems.length > 0;
        while (shouldRetry) {
            shouldRetry = false;
            possibleInheritableItems = possibleInheritableItems.filter(possible => {
                const prerequisiteResponse = meetsPrerequisites(actor, possible.system.prerequisite, {
                    embeddedItemOverride: actualInheritable,
                    existingTraitPrerequisite: possible.type === "trait",
                    isLoad: true
                });
                if (!prerequisiteResponse.doesFail) {
                    actualInheritable.push(possible);
                    shouldRetry = true;
                    return false
                }
                return true;
            });
        }

        return actualInheritable;
    }

    const hash = JSON.stringify(options);

    return actor.getCached && !options.skipCache ? actor.getCached(`inheritableItems` + hash, fn) : fn();
}

export function resolveWeight(weight, quantity = 1, costFactor = 1, actor) {
    weight = `${weight}`.toLowerCase();
    let unitMultiplier = 1;

    if (weight.endsWith(" ton")) {
        unitMultiplier = 1000;
    }
    if (weight.includes("cost factor")) {
        weight = weight.replace("cost factor", `${costFactor}`)
        weight = weight.replace(" x ", " * ")
        weight = weight.replace(/ kgs| kg| kilogram| ton/, "")
    }
    let numericWeight = resolveExpression(weight, actor)
    return numericWeight * unitMultiplier * quantity
} // noinspection JSClosureCompilerSyntax
export const COMMMA_LIST = /, or | or |, /;
export const ALPHA_FINAL_NAME = (a, b) => {
    let x = a.finalName?.toLowerCase();
    let y = b.finalName?.toLowerCase();
    if (x < y) {
        return -1;
    }
    if (x > y) {
        return 1;
    }
    return 0;
};

// v14test62: multiple damage reductions do not add -- only the single
// most beneficial one for the damage type applies (core p.158). A change
// with no modifier is untyped and always applies; a modifier names the
// damage type(s) it applies to, split the same way damage types are.
// Values keep toNumber semantics; a non-numeric value (which used to turn
// the damage into NaN) is skipped, and no floor is invented -- a lone
// negative change still applies exactly as before.
export function mostBeneficialDamageReduction(damageReductions, damageTypes = []) {
    let best;
    for (const damageReduction of damageReductions ?? []) {
        const modifier = damageReduction?.modifier || "";
        if (modifier && innerJoin(damageTypes, String(modifier).split(COMMMA_LIST)).length === 0) {
            continue;
        }
        const value = toNumber(damageReduction.value);
        if (typeof value === "number" && Number.isFinite(value)) {
            best = best === undefined ? value : Math.max(best, value);
        }
    }
    return best ?? 0;
}

// v14test62: the displayed DR is the applied DR, from the same helper --
// the untyped number, plus each named type whose most beneficial DR
// differs from it (a typed change no better than the untyped one never
// changes application, so it is not listed).
export function damageReductionDisplay(damageReductions) {
    const untyped = mostBeneficialDamageReduction(damageReductions, []);
    const types = [];
    for (const damageReduction of damageReductions ?? []) {
        for (const type of String(damageReduction?.modifier || "").split(COMMMA_LIST)) {
            if (type && !types.includes(type)) {
                types.push(type);
            }
        }
    }
    const typed = types
        .map(type => [type, mostBeneficialDamageReduction(damageReductions, [type])])
        .filter(([, value]) => value !== untyped);
    return typed.length === 0 ? untyped
        : `${untyped} (${typed.map(([type, value]) => `${value} vs ${type}`).join(", ")})`;
}

export function viewableEntityFromEntityType(type) {
    switch (type) {
        case 'forcePower':
            return 'Force Powers'
        case 'forceTechnique':
            return 'Force Technique'
        case 'forceSecret':
            return 'Force Secret'
    }
}

export function onCollapseToggle(event) {
    let down = "fa-minus";
    let up = "fa-plus";
    event.stopPropagation();
    let button = $(event.currentTarget);

    let children = button.find("i.fas");
    children.each((i, e) => {
        if (e.classList.contains(down)) {
            e.classList.remove(down);
            e.classList.add(up);
        } else if (e.classList.contains(up)) {
            e.classList.remove(up);
            e.classList.add(down);
        }
    })

    let container = button.closest(".collapsible-container")
    let collapsible = container.find(".collapsible")
    collapsible.each((i, div) => {
        if (div.style.display === "grid") {
            div.style.display = "none"
        } else {
            div.style.display = "grid"
        }
    })
}

export function convertOverrideToMode(changes) {
    if (changes) {
        for (const change of changes.entries()) {
            if (change.mode) {
                continue;
            }
            let override = change.override;
            delete change.override;
            if (override) {
                change.type = "override";
            } else {
                change.type = "add";
            }
        }
        return changes;
    }
}

export function getParentByHTMLClass(ev, token) {
    let cursor = ev.target;
    while (cursor != null && !cursor.classList.contains(token)) {
        cursor = cursor.parentElement;
    }
    return cursor;
}

export function getDocumentByUuidOLD(uuid) {
    if(!uuid){
        return;
    }
    let toks = uuid.split(".")
    let source = game;
    let last = "";
    for (let [i, tok] of toks.entries()) {
        if(!source ){
            console.warn(`source is null at ${tok}`)
        }
        if (tok === "Scene") {
            source = source?.scenes;
        }else if (tok === "Token") {
            source = source?.tokens;
        } else if (tok === "Actor") {
            source = source?.actors;
        } else if (tok === "Item") {
            if (i === 0) {
                source = game.items;
                if(!source.get(toks[i+1])){
                    let compendiums = getCompendium("item");
                    let item;
                    for(let compendium of compendiums){
                        if(compendium.find){
                            item = compendium.find(item => item.id === toks[i+1]);
                        }else{
                            console.log("huh?")
                            compendium.get(toks[i+1])
                        }
                        if(item) break;
                    }
                    if(item){
                        source = {}
                        source[toks[i+1]] = item;
                    }
                }
                continue;
            }
            source = source?.items;
        } else if (tok === "ActiveEffect") {
            source = source?.effects;
        } else {
            source = source?.get(tok)
            if(!source){
                if(last === "Actor"){
                    game.actors.get(tok)
                }
            }
        }
        last = tok
    }
    return source;
}

function getEffectBlock(effect) {
    return `<div class="panel flex-col"><div>${effect.name}</div><div><img src="${effect.img}"></div></div>`;
}

export function linkEffects(effectId1, effectId2) {
    const effect1 = fromUuidSync(effectId1)
    const effect2 = fromUuidSync(effectId2)

    let effectBlock1 = getEffectBlock(effect1)
    let effectBlock2 = getEffectBlock(effect2)
    let comboBlock = `<div class="flex-col padding-3"><div><-- Will become a</div><div><select>
<option value="parent">Parent</option>
<option value="child">Child</option>
<option value="mirror">Mirror</option>
<option value="exclusive">Exclusive</option>
</select></div><div>of --></div></div>`

    const title = "Create Link";
    const content = `<div class="flex-row">${effectBlock1}${comboBlock}${effectBlock2}</div>`

    let data = {
        title,
        content,
        buttons: {
            attack: {
                label: "Create Links",
                callback: (html) => {
                    let select = html.find("select")[0];

                    effect1.addLinks(effect2, select.value);
                }
            },
            saveMacro: {
                label: "Cancel",
                callback: (html) => {

                }
            }
        },
        render: async (html) => {

        },
        callback: () => {
        },
        options: {}
    };

    const options = {
        classes: ["swse", "dialog"],
        resizable: true,
        popOut: true
    };

    new Dialog(data, options).render(true);
}


export function addBlankModificationEffect() {
    if (this.canUserModify(game.user, 'update')) {
        return this.createEmbeddedDocuments("ActiveEffect", [foundry.utils.deepClone(DEFAULT_MODIFICATION_EFFECT)]);
    }
}
export function addBlankMode() {
    if (this.canUserModify(game.user, 'update')) {
        return this.createEmbeddedDocuments("ActiveEffect", [foundry.utils.deepClone(DEFAULT_MODE_EFFECT)]);
    }
}

export function plus(evaluated = false) {
    const operatorTerm = new foundry.dice.terms.OperatorTerm({operator: "+"});
    operatorTerm._evaluated = evaluated;
    return operatorTerm;
}

export function mult(evaluated = false) {
    const operatorTerm = new foundry.dice.terms.OperatorTerm({operator: "*"});
    operatorTerm._evaluated = evaluated;
    return operatorTerm;
}

export function minus(evaluated = false) {
    const operatorTerm = new foundry.dice.terms.OperatorTerm({operator: "-"});
    operatorTerm._evaluated = evaluated;
    return operatorTerm;
}
function numeric(num, flavor, modifiers, evaluated = false) {
    const numericTerm = new foundry.dice.terms.NumericTerm(
        {
            number: Math.abs(num),
            options: {
                flavor: flavor,
                modifiers: modifiers.filter(m => m.modType !== "prerequisite"),
                prerequisites: modifiers.filter(m => m.modType === "prerequisite")
            }
        });
    numericTerm._evaluated = evaluated;
    return numericTerm;
}

export function appendTerms(value, flavor, modifiers) {
    let toks = `${value}`.replace(/\+/g, " + ").replace(/-/g, " - ").replace(/\*/g, " * ").replace(/\//g, " / ").split(" ")

    let terms = [];
    let buffer = "";
    for (let tok of toks) {
        if (tok === "-") {
            buffer = "-"
            continue;
        } else if (tok === "+" || tok === "") {
            continue;
        }
        terms.push(...appendTerm(`${buffer}${tok}`, flavor, modifiers))
        buffer = ""
    }
    return terms;
}

/**
 *
 * @param value
 * @param flavor
 * @param modifiers
 * @param evaluated
 * @return {[RollTerm]}
 */
export function appendTerm(value, flavor, modifiers = [], evaluated = false) {
    if(!value)
        return [];

    if (`${parseInt(value)}` === `${value}`) {
        return appendNumericTerm(value, flavor, modifiers, evaluated);
    }
    if(value.split("d").length > 1){
        return appendDieTerm(value, flavor, modifiers, evaluated)
    }
    console.warn(`unknown term ${value}`)
    return [];
}

export function appendDieTerm(value, flavor) {
    if (!value) {
        return [];
    }

    let parts = value.split("d")
    let number = parseInt(parts[0]);
    let faces = parseInt(parts[1]);
    if (number === 0) {
        return [];
    }
    return [number > -1 ? plus() : minus(),
        new foundry.dice.terms.Die({number: Math.abs(number), faces, options: {flavor}})];
}


export function appendNumericTerm(value, flavor, modifiers = [], evaluated = false) {
    if (!value) {
        return [];
    }
    let num;
    let toks = [];
    if(typeof value === 'string'){
        toks = value.split(":")
        num = parseInt(toks[0]);
    } else {
        num = value;
    }
    if (num === 0 || toks.length > 1) {
        return [];
    }

    return [
        num > -1 ? plus(evaluated) : minus(evaluated),
        numeric(num, flavor, modifiers, evaluated)
    ];
}

function generateUUID(actorId, itemId, effectId) {
    let response = "";
    if (actorId) {
        response += `Actor.${actorId}`;
    }
    if (itemId) {
        response = response.length === 22 ? response + "." : response
        response += `Item.${itemId}`;
    }
    if (effectId) {
        response = response.length === 44 ? response + "." : response
        response += `Effect.${effectId}`;
    }
    return response;
}


export function getCleanListFromCSV(name) {
    return name.split(",").map(n => n.trim());
}

function getChatType(context) {
    if(context.inCharacter){
        return CONST.CHAT_MESSAGE_STYLES.IC
    }
    return CONST.CHAT_MESSAGE_STYLES.OOC;
}

export function toChat(content, actor = undefined, flavor="", context={}) {
    // v14test26: actor is optional (a world item has no parent, and a
    // plain call has no sheet this); no actor means a plain speaker.
    let speaker = ChatMessage.getSpeaker(actor ? {actor} : {});

    let messageData = {
        user: game.user.id,
        speaker: speaker,
        flavor: flavor,
        style: getChatType(context),
        content,
        sound: CONFIG.sounds.dice,
        flags: context.flags,
        whisper: [],
        blind: false
    }

    let cls = getDocumentClass("ChatMessage");
    let msg = new cls(messageData);

    // v14test18: the legacy static call hard-coded the old "roll" mode, so
    // sheet skill/deflect rolls ignored the user's core roll mode (attack
    // cards were fixed in v14test9). Only callers that pass a rollResult are
    // rolls; health notifications, damage results and item descriptions
    // pass none and stay public, as before.
    if (context.rollResult) {
        const rollMode = game.settings.get("core", "rollMode");
        if (rollMode) msg.applyRollMode(rollMode);
    }

    return cls.create(msg, {});
}

function performAttack(actor, type, attackKey, macro) {
    return async html => {
        let macroName = html.find("#macro-name")[0];
        let attackRoll = html.find("#attack-roll")[0];
        let damageRoll = html.find("#damage-roll")[0];
        let changes = [
            {key: "toHitModifier", value: attackRoll.value},
            {key: "damage", value: damageRoll.value}
        ]

        if(macro){
            await createAttackMacro({
                macroName: macroName.value,
                actorUUID: actor.uuid,
                type: type === "fullAttack" ? Attack.TYPES.FULL_ATTACK : Attack.TYPES.SINGLE_ATTACK,
                attackKeys: [attackKey],
                changes: changes
            })
            return
        }

        await makeAttack({
            actorUUID: actor.uuid,
            type: type === "fullAttack" ? Attack.TYPES.FULL_ATTACK : Attack.TYPES.SINGLE_ATTACK,
            attackKeys: [attackKey],
            changes: changes
        });
    };
}

// v14test70 (T27, Matt ruling 2026-12-18): right-clicking an attack gives
// OPTIONS — a menu of what you can do with that attack (single attack,
// Full Attack, save macro) and you pick. Full Attack is a choice inside
// the right-click menu, not a straight jump and not button-only.
async function openAttackOptionsDialog(actor, type, attackKey) {
    const attackName = actor.attack.attacks.find(a => a.attackKey === attackKey)?.name;

    let attackWithOptions = `<div>
    <div class="medium labeled-input">
        <label for="macro-name" class="text">Macro Name</label>
        <input class="input" id="macro-name" type="text" value="${actor.name + " : " + attackName}" placeholder=""/>
    </div>
    <div class="medium labeled-input">
        <label for="attack-roll" class="text">Attack Roll</label>
        <input class="input" id="attack-roll" type="text" value="0" placeholder=""/>
    </div>
    <div class="medium labeled-input">
        <label for="damage-roll" class="text">Damage Roll</label>
        <input class="input" id="damage-roll" type="text" value="0" placeholder=""/>
    </div>
</div>`

    await Dialog.wait({
        title: type === "fullAttack" ? `Full Attack or Add Macro with options` : `Attack or Add Macro with options`,
        content: attackWithOptions,
        buttons: {
            attack:{
                label: type === "fullAttack" ? "Full Attack" : "Attack",
                callback: performAttack(actor, type, attackKey)
            },
            saveMacro:{
                label: "Save Macro",
                callback: performAttack(actor, type, attackKey, true)
            }
        },
        callback: performAttack(actor, type, attackKey)

    })
}

export function attackOptions(actor) {
    const options = [];

    options.push({
        name: "Attack with options",
        icon: '<i class="fas fa-edit"/>',
        callback: async (element) => {
            await openAttackOptionsDialog(actor, "singleAttack", element.dataset.attackKey);
        }
    })

    options.push({
        name: "Full Attack with options",
        icon: '<i class="fas fa-edit"/>',
        callback: async (element) => {
            await openAttackOptionsDialog(actor, "fullAttack", element.dataset.attackKey);
        }
    })

    options.push({
        name: "Save Macro",
        icon: '<i class="fas fa-save"/>',
        callback: async (element) => {
            const attackKey = element.dataset.attackKey;
            const attackName = actor.attack.attacks.find(a => a.attackKey === attackKey)?.name;
            await createAttackMacro({
                macroName: `${actor.name} : ${attackName}`,
                actorUUID: actor.uuid,
                actorId: actor.id,
                actorName: actor.name,
                label: attackName,
                type: Attack.TYPES.SINGLE_ATTACK,
                attackKeys: [attackKey],
                changes: []
            })
        }
    })

    return options;
}

export function numericOverrideOptions(actor) {
    let options = [];
    options.push({
        name: "Set Override",
        icon: '<i class="fas fa-edit">',
        callback: async (element) => {
            console.log(element)
            let overrideKey = element.dataset['overrideKey'];
            let overrideName = element.dataset['overrideName'];
            let context = element.dataset['context'];
            let value = await Dialog.prompt({
                title: `Set ${overrideName}`,
                content: `<p>Set ${overrideName}</p><br/><input class="choice" type="number" data-option-key="">`,
                callback: html => {
                    let find = html.find(".choice");

                    for (let foundElement of find) {
                        return foundElement.value;
                    }
                }
            })

            let data = {};
            data[overrideKey] = toNumber(value);

            if(context === "health" && game.settings.get("swse", "enableNotificationsOnHealthChange")){
                const content = `${game.user.name} has changed health override to ${value}`

                toChat(content, actor)
            }

            await actor.safeUpdate(data);
        }
    })

    options.push({
        name: `Remove Override`,
        icon: '<i class="fas fa-delete">',
        callback: element => {

            const overrideKey = element.dataset['overrideKey'];
            const context = element.dataset['context'];
            const data = {};
            data[overrideKey] = null;


            if(context === "health" && game.settings.get("swse", "enableNotificationsOnHealthChange")){
                const content = `${game.user.name} has removed the Health Override`

                toChat(content, actor)
            }

            actor.safeUpdate(data);
        },
        condition: element => {
            let override = element.dataset["override"]
            return !!override
        }
    })

    return options;
}

/**
 * Returns the distance between 2 points in squares. Points are token
 * centres (v14test70, T2, Matt ruling 2026-12-18). Counting follows the
 * book (p.158): EVERY diagonal counts 2, replacing the old alternating
 * 1-2 ("1212") formula, so the total is dx + dy.
 *
 * @param a a point
 * @param a.x {number}
 * @param a.y {number}
 * @param b a point
 * @param b.x {number}
 * @param b.y {number}
 * @return {number}
 */
export function getDistance(a, b) {
    let xDiff = Math.floor(Math.abs(a.x - b.x));
    let yDiff = Math.floor(Math.abs(a.y - b.y));

    return xDiff + yDiff;
}

export function mergeColor(colors) {
    if (colors.length === 0) {
        return "#000000"
    }

    let reds = 0;
    let blues = 0;
    let greens = 0;
    if (colors.length > 0) {
        for (const color of colors) {
            reds += parseInt(color.substring(1, 3), 16)
            blues += parseInt(color.substring(3, 5), 16)
            greens += parseInt(color.substring(5), 16)
        }
        reds = Math.round(reds / colors.length);
        blues = Math.round(blues / colors.length);
        greens = Math.round(greens / colors.length);
    }

    return `#${reds.toString(16).padStart(2, '0')}${blues.toString(16).padStart(2, '0')}${greens.toString(16).padStart(2, '0')}`;
}

export const getActorFromId = function (id) {
    let actor = null;
    if (id) {
        actor = game.actors?.tokens[id]
        if (!actor) actor = game.actors?.get(id);
    }
    if (!actor) {
        const speaker = ChatMessage.getSpeaker();
        if (speaker.token && !actor) actor = game.actors.tokens[speaker.token];
        if (!actor) actor = game.actors.get(speaker.actor);
    }
    return actor;
};