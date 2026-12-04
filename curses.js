'use strict';

const MAHITO = 11, JOGO = 12, HANAMI = 13, TRANSFIGURED = 14, CUSTOM_START = 15;
const curseStats = [
    ['真人', 40, 110, 30, 40, 15, 25, 12, 5, 3, 160, 2],
    ['漏瑚', 45, 90, 25, 55, 12, 25, 15, 5, 3, 180, 2],
    ['花御', 40, 180, 40, 38, 35, 30, 8, 5, 4, 160, 1],
    null
];
const curseSkills = [
    [
        ['打撃', 2, 0, 30, 1, 1, 'physical'],
        ['肉体変形・刃', 2, 6, 35, 2, 1.35, 'shapeBlade'],
        ['肉体変形・伸長', 3, 12, 45, 4, 1.55, 'shapeReach'],
        ['肉体変形・翼', 2, 10, 30, 4, 0, 'curseLeap'],
        ['無為転変', 3, 20, 55, 1, 0.85, 'soulTouch'],
        ['改造人間', 3, 25, 50, 2, 0, 'transfigure']
    ], [
        ['打撃', 2, 0, 30, 1, 1, 'physical'],
        ['火炎放射', 3, 18, 50, 4, 1.15, 'flameLine'],
        ['火山噴火', 4, 28, 65, 5, 1.30, 'eruption'],
        ['火礫蟲', 3, 15, 45, 6, 1.35, 'emberInsect'],
        ['火山設置', 2, 16, 35, 3, 0, 'volcano'],
        ['炎熱移動', 2, 10, 30, 3, 0, 'curseLeap']
    ], [
        ['打撃', 2, 0, 30, 1, 1, 'physical'],
        ['根の攻撃', 3, 14, 45, 5, 1.45, 'rootLine'],
        ['根の拘束', 3, 15, 45, 4, 0.8, 'rootBind'],
        ['呪いの種子', 2, 14, 40, 4, 0.85, 'curseSeed'],
        ['木根生成', 2, 12, 35, 3, 0, 'rootWall'],
        ['花畑', 3, 20, 50, 4, 0, 'flowerField']
    ], [['打撃', 2, 0, 30, 1, 1.2, 'physical']]
];
const transfiguredStats = ['改造人間', 0, 42, 25, 0, 8, 8, 11, 3, 1, 0, 2];
const curseCooldowns = {
    curseLeap: 15, soulTouch: 15, transfigure: 25, flameLine: 15, eruption: 25,
    volcano: 10, rootBind: 20, curseSeed: 25, rootWall: 10, flowerField: 25
};
const curseDescriptions = {
    shapeBlade: '物理・射線が必要',
    shapeReach: '物理・射線が必要',
    curseLeap: '拘束中不可。障害物を越えて空きマスに移動する',
    soulTouch: 'ガードで蓄積を防ぐ。魂損傷は40T、最大3段階。蓄積1段階につき次回の無為転変が8ダメージ増加',
    transfigure: '改造人間を1体まで召喚。35Tで消滅し、真人が倒れても消滅',
    flameLine: '直線貫通・壁で停止。誤射あり。火傷15T',
    eruption: '対象地点の十字1マス・誤射あり。火傷15T',
    emberInsect: '遠距離術式・射線が必要',
    volcano: '最大2基、30T。敵が設置マスへ移動すると十字1マスに噴火。誤射あり',
    rootLine: '直線貫通・壁で停止。誤射あり',
    rootBind: 'ガードで拘束を防ぐ。拘束8T、付与後20Tは根の拘束を再付与できない',
    curseSeed: 'ガードで付着を防ぐ。25Tの間、技のCEを支払うたびにその半分（切り上げ、最大8）のHPを失う',
    rootWall: 'HP35の障害物を最大2個生成。25T。正面からの単体ダメージ技で破壊可能',
    flowerField: '対象地点の十字1マスにいる敵の攻撃・術式威力を20%低下、15T'
};
const cursePassives = {
    [MAHITO]: '魂の形状維持：被物理ダメージの40%（切り捨て）をCEで肩代わり。虎杖の攻撃、術式、魂への攻撃には無効。肉体硬化／肉体変形・回避／変形反撃を選べる。',
    [JOGO]: '炎熱防御と接近迎撃「炎熱迎撃」を持つ。火傷は15Tの間、5Tごとに4ダメージ。ガードで火傷を防げる。',
    [HANAMI]: '樹皮防御と進入迎撃「根の迎撃」を持つ。根の拘束には再付与間隔がある。呪いの種子はCEを使わない技には反応しない。'
};
const curseReactions = {
    shapeGuard: {unit: MAHITO, name: '肉体硬化', rp: 1, ce: 5, factor: 0.35},
    shapeDodge: {unit: MAHITO, name: '肉体変形・回避', rp: 1, ce: 6},
    shapeCounter: {unit: MAHITO, name: '変形反撃', rp: 2, ce: 6},
    flameGuard: {unit: JOGO, name: '炎熱防御', rp: 1, ce: 8, factor: 0.30},
    barkGuard: {unit: HANAMI, name: '樹皮防御', rp: 1, ce: 6, factor: 0.30}
};

function isSummoned(i) {
    return i === 6 || i === 7 || i === TRANSFIGURED;
}

function curseArt(i, kind) {
    const colors = ['#a38ec5', '#e78944', '#8fb280', '#a4a9ad'];
    const index = i - MAHITO;
    const shapes = [
        'M32 8 52 16 54 37 44 59 20 59 10 37 12 16Z M23 23 40 39 M21 35 38 19',
        'M13 45 21 19 29 11 32 2 35 11 43 19 51 45 42 59 22 59Z M22 35 32 29 42 35 32 43Z',
        'M32 19 18 4 23 24 12 35 21 57 43 57 52 35 41 24 46 4Z M22 34 29 39 M42 34 35 39',
        'M16 18 22 8 44 8 51 22 45 53 21 57 11 38Z M21 31 41 28 M24 39 39 41'
    ];
    return `<svg class="unit-art ${kind}" viewBox="0 0 64 64" aria-hidden="true"><path d="${shapes[index]}" fill="${colors[index]}" stroke="#25212c" stroke-width="3" stroke-linejoin="round"/></svg>`;
}

function activeConstructs(u) {
    return u.hp > 0 ? (u.constructs || []).filter(o => o.until > T && o.hp > 0) : [];
}

function curseObjectAt(x, y, kind) {
    const type = kind || 'rootWall';
    const creator = type === 'rootWall' ? HANAMI : JOGO;
    for (const u of U) {
        if (u.i !== creator || u.hp <= 0 || !u.constructs) continue;
        const object = u.constructs.find(o => o.kind === type && o.x === x && o.y === y && o.until > T && o.hp > 0);
        if (object) return object;
    }
}

function blocksTile(x, y) {
    return ground(x, y) === 'wall' || !!curseObjectAt(x, y, 'rootWall');
}

function curseTarget(a, s, x, y) {
    const k = s[6], b = at(x, y);
    if (k === 'flameLine' || k === 'rootLine') {
        return (x === a.x || y === a.y) && (x !== a.x || y !== a.y);
    }
    if (k === 'eruption' || k === 'flowerField') return los(a, {x, y});
    if (k === 'curseLeap') return !b && !blocksTile(x, y) && !(a.bind > T);
    if (k === 'transfigure') {
        return !b && !blocksTile(x, y) && !U.some(v => v.owner === a.id && v.i === TRANSFIGURED && v.hp > 0);
    }
    if (k === 'volcano' || k === 'rootWall') {
        return !b && !blocksTile(x, y) && !curseObjectAt(x, y, 'volcano') &&
            activeConstructs(a).filter(o => o.kind === k).length < 2 &&
            los(a, {x, y});
    }
    if (!b && curseObjectAt(x, y, 'rootWall')) {
        return s[5] > 0 && !['pull', 'resonance', 'blast', 'rubble', 'line', 'sweep'].includes(k) &&
            !voice(k) && los(a, {x, y});
    }
    return null;
}

function curseMagic(k) {
    return ['soulTouch', 'flameLine', 'eruption', 'emberInsect', 'volcanoBurst',
        'rootLine', 'rootBind', 'curseSeed', 'rootIntercept', 'flameIntercept'].includes(k);
}

function curseDamage(b, s, raw) {
    if (s[6] === 'soulTouch' && b.soulUntil > T) raw += 8 * b.soulStacks;
    return raw;
}

function shapeReduction(a, b, s, raw) {
    const k = s[6];
    const magical = curseMagic(k) || voice(k) ||
        ['magic', 'mark', 'resonance', 'blast', 'pushmagic', 'bind', 'bleed', 'line'].includes(k);
    if (b.i !== MAHITO || a.i === 0 || magical || raw <= 1) return 0;
    return Math.min(b.ce, Math.floor(raw * 0.4), raw - 1);
}

function attackDamage(a, b, s, factor = 1, reactionCE = 0, apply = false) {
    const raw = Math.floor(damage(a, b, s) * factor);
    const reduction = shapeReduction(a, reactionCE ? {...b, ce: b.ce - reactionCE} : b, s, raw);
    if (apply && reduction) {
        spend(b, 0, 0, reduction);
        b.ce -= reduction;
        seedCost(b, reduction);
    }
    return raw - reduction;
}

function counterDamage(a, b, transformed) {
    const s = [transformed ? '変形反撃' : '反撃', 0, 0, 30, 1, transformed ? 1.4 : 1, 'physical'];
    if (transformed) return attackDamage(a, b, s, 1, 0, true);
    const power = a.flowersUntil > T ? Math.floor(a.atk * 0.8) : a.atk;
    const raw = Math.max(1, power - b.def);
    const reduction = shapeReduction(a, b, s, raw);
    if (reduction) {
        spend(b, 0, 0, reduction);
        b.ce -= reduction;
        seedCost(b, reduction);
    }
    return raw - reduction;
}

function curseTilePreview(a, s, x, y) {
    const k = s[6];
    if (['flameLine', 'rootLine', 'eruption'].includes(k)) {
        return curseArea({a, s, x, y}).map(v => v.n + ' ' + attackDamage(a, v, s) + ' DMG').join(' / ');
    }
    if (!at(x, y) && curseObjectAt(x, y, 'rootWall') && s[5] > 0) {
        return '木根 ' + damage(a, {i: -1, def: 10, res: 10, x, y}, s) + ' DMG';
    }
    return '';
}

function seedCost(u, ce) {
    if (ce > 0 && u.seedUntil > T) {
        const hp = Math.min(Math.max(0, u.hp - 1), 8, Math.ceil(ce / 2));
        u.hp -= hp;
        if (hp) say(u.n + ' 呪いの種子 −' + hp + ' HP');
    }
}

function curseArea(q) {
    const {a, s, x, y} = q;
    if (['eruption', 'volcanoBurst', 'flowerField'].includes(s[6])) {
        return U.filter(v => v.hp > 0 && dist(v, {x, y}) <= 1);
    }
    if (s[6] !== 'flameLine' && s[6] !== 'rootLine') return null;
    const targets = [];
    const dx = Math.sign(x - a.x), dy = Math.sign(y - a.y);
    for (let n = 1; n <= s[4]; n++) {
        const X = a.x + n * dx, Y = a.y + n * dy;
        if (!inside(X, Y) || blocksTile(X, Y)) break;
        const v = at(X, Y);
        if (v) targets.push(v);
    }
    return targets;
}

function curseStatus(a, b, s, guarded) {
    if (guarded || b.hp <= 0) return;
    const k = s[6];
    if (k === 'soulTouch') {
        b.soulStacks = Math.min(3, (b.soulUntil > T ? b.soulStacks : 0) + 1);
        b.soulUntil = T + 40;
    }
    if (['flameLine', 'eruption', 'volcanoBurst', 'flameIntercept'].includes(k)) {
        b.burnUntil = Math.max(b.burnUntil || 0, T + 15);
    }
    if (['rootBind', 'rootIntercept'].includes(k) && !(b.rootImmuneUntil > T)) {
        b.bind = Math.max(b.bind, T + (k === 'rootIntercept' ? 5 : 8));
        b.rootImmuneUntil = T + 20;
    }
    if (k === 'curseSeed' && !(b.seedUntil > T)) b.seedUntil = T + 25;
}

function curseTick(u) {
    if (u.burnUntil > T && T % 5 === 0) u.hp -= 4;
    if (u.i === TRANSFIGURED && u.expires <= T) u.hp = 0;
}

function curseAction(a, s, x, y) {
    const k = s[6];
    const root = !at(x, y) && curseObjectAt(x, y, 'rootWall');
    if (root && curseTarget(a, s, x, y) === true && !['eruption', 'rootLine', 'flameLine', 'flowerField'].includes(k)) {
        pay(s);
        const d = Math.max(1, damage(a, {i: -1, def: 10, res: 10, x, y}, s));
        root.hp = Math.max(0, root.hp - d);
        say('木根 −' + d + ' HP（残り ' + root.hp + '）');
        render();
        playFX(a, s, x, y, [{x, y, d}]);
        return true;
    }
    if (k === 'flameLine' || k === 'rootLine' || k === 'eruption') {
        pay(s);
        startAttack(a, null, s, x, y);
        return true;
    }
    if (!['curseLeap', 'transfigure', 'rootWall', 'volcano', 'flowerField'].includes(k)) return false;
    pay(s);
    if (k === 'curseLeap') {
        a.x = x;
        a.y = y;
        triggerVolcano(a);
        if (!dead() && a.hp <= 0) next();
    } else if (k === 'transfigure') {
        const v = unit(TRANSFIGURED, a.t, x, y);
        v.owner = a.id;
        v.expires = T + 35;
        U.push(v);
    } else if (k === 'flowerField') {
        for (const v of curseArea({a, s, x, y}).filter(v => v.t !== a.t)) {
            if (!(v.flowersUntil > T)) v.flowersUntil = T + 15;
        }
    } else {
        a.constructs = activeConstructs(a);
        a.constructs.push({kind: k, x, y, hp: k === 'rootWall' ? 35 : 1, until: T + (k === 'rootWall' ? 25 : 30)});
    }
    render();
    playFX(a, s, x, y);
    return true;
}

function triggerVolcano(v) {
    const trap = curseObjectAt(v.x, v.y, 'volcano');
    const owner = trap && U.find(u => u.hp > 0 && u.constructs?.includes(trap));
    if (!owner || owner.t === v.t) return false;
    trap.hp = 0;
    const s = ['設置火山・噴火', 0, 0, 0, 1, 0.95, 'volcanoBurst'];
    recordUse(owner, s[0]);
    for (const b of curseArea({a: owner, s, x: v.x, y: v.y})) {
        const d = attackDamage(owner, b, s, 1, 0, true);
        hit(owner, b, d, s[0]);
        curseStatus(owner, b, s, false);
        say(b.n + ' 設置火山 ' + d + ' DMG');
    }
    return true;
}

function curseIntercept(v, before, after) {
    if (v.i === JOGO && before > 1 && after === 1) return {s: ['炎熱迎撃', 0, 10, 35, 1, 0.95, 'flameIntercept'], rp: 2};
    if (v.i === HANAMI && before > 2 && after <= 2) return {s: ['根の迎撃', 0, 8, 30, 2, 0.95, 'rootIntercept'], rp: 2};
    return null;
}

function curseReactionOptions(u, q, targeted) {
    if (!targeted) return [];
    return Object.entries(curseReactions).filter(([key, r]) => r.unit === u.i && u.rp >= r.rp && u.ce >= r.ce &&
        (r.factor || (key === 'shapeDodge' ? dodges(u, q).length : dist(q.a, u) === 1))).map(([key]) => key);
}

function curseResolve(q, u, key, id) {
    const r = curseReactions[key];
    if (!r) return false;
    const destination = key === 'shapeDodge' ? dodges(u, q)[id] : null;
    if (key === 'shapeDodge' && !destination) return false;
    spend(u, 0, r.rp, r.ce);
    u.rp -= r.rp;
    u.ce -= r.ce;
    seedCost(u, r.ce);
    u.ct -= r.factor ? 15 : destination ? 20 : 30;
    if (r.factor) {
        q.guards.push(u.id);
        (q.guardFactors ??= {})[u.id] = r.factor;
    } else if (destination) {
        Object.assign(u, destination);
        triggerVolcano(u);
    } else {
        q.counters.push(u.id);
        (q.shapeCounters ??= []).push(u.id);
    }
    say(u.n + ' ' + r.name);
    reactionCue(r.factor ? 'guard' : destination ? 'dodge' : 'counter', u);
    return true;
}

function curseReactionButtons(q, u, options) {
    return options.filter(k => curseReactions[k]).map(k => {
        const r = curseReactions[k];
        const label = r.name + ' RP' + r.rp + ' CE' + r.ce;
        if (k === 'shapeDodge') return dodges(u, q).map((v, i) =>
            `<button onclick="resolve('${k}',${i})">${label} (${v.x + 1},${v.y + 1})</button>`).join(' ');
        const preview = r.factor ? ' (' + attackDamage(q.a, u, q.s, r.factor, r.ce) + ' DMG)' : '';
        return `<button onclick="resolve('${k}')">${label}${preview}</button>`;
    }).join(' ');
}

function curseIndicators(u) {
    return [
        u.soulUntil > T ? '魂損傷' + u.soulStacks + ' 残' + (u.soulUntil - T) + 'T' : '',
        u.burnUntil > T ? '火傷 残' + (u.burnUntil - T) + 'T' : '',
        u.seedUntil > T ? '種子 残' + (u.seedUntil - T) + 'T' : '',
        u.flowersUntil > T ? '花畑 残' + (u.flowersUntil - T) + 'T' : ''
    ].filter(Boolean).join(' / ');
}

const trainingStats = ['hp', 'ce', 'rp', 'ct'];

function setupPanel() {
    const controls = U.filter(u => u.t === p).map(u => {
        const fields = trainingStats.map(k => `<label>${k.toUpperCase()}
            <input type="number" min="0" style="width:65px" value="${u[k]}" onchange="testValue(${u.id},'${k}',this.value)">
            </label>`).join(' ');
        return `<p>${u.n} ${fields}</p>`;
    }).join('');
    return `<div class="panel"><b>テスト初期設定</b>${controls}</div>`;
}

function testValue(id, k, value) {
    if (setup || !lab || phase !== 'deploy' || !trainingStats.includes(k)) return;
    const u = U.find(v => v.id === id && v.t === p);
    const number = Number(value);
    if (!u || !Number.isFinite(number) || number < 0) return;
    const limit = {hp: u.max, rp: u.rpmax}[k] ?? 9999;
    u[k] = Math.min(limit, Math.floor(number));
    render();
}
