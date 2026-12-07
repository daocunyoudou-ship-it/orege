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

// The two entry pages share this catalog through their existing cached script.
// Resolve their lexical bindings only when the title screen requests the catalog.
const getEncyclopediaData = (() => {
    const summons = [
        ['dogWhite', 6, 1], ['dogBlack', 6, 1], ['dog', 6, 1],
        ['bird', 7, 1], ['transfigured', TRANSFIGURED, MAHITO]
    ];
    const statKeys = ['hp', 'atk', 'mag', 'def', 'res', 'spd', 'ap', 'rp', 'ce', 'mov'];
    const offense = '攻撃解決時の共通反応。防御・回避・反撃はそれぞれの条件で判定。';
    const statView = values => Object.fromEntries(statKeys.map((key, i) => [
        key, Number.isFinite(values[i]) ? values[i] : null
    ]));
    const finite = value => Number.isFinite(value) ? value : null;
    const freeze = value => {
        if (value && typeof value === 'object' && !Object.isFrozen(value)) {
            Object.values(value).forEach(freeze);
            Object.freeze(value);
        }
        return value;
    };

    const abilityRows = [
        ['01', [0, 2, 3], '集中と黒閃', '最終対象との距離1で技が命中', '集中+1。黒閃命中で集中を消費し、威力×1.2、SPD×1.1、CE×0.8（切り捨て）', '黒閃強化3回分。発動手番から手番終了ごとに減少', '集中上限3。黒閃が空振りなら集中を維持', 'finishAttack / end / speed / ceCost'],
        ['02', [0], '反撃と真人の肩代わり', '虎杖の通常反撃が成立、または真人への攻撃', '反撃で集中+1。真人の魂の形状維持を無視', null, '集中上限3', 'finishAttack / shapeReduction'],
        ['03', [1, 'dogWhite', 'dogBlack', 'dog'], '式神管理と継承', '召喚時、または所有玉犬の戦闘不能判定時', '生存式神は通常2体、伏黒が領域内なら3体。生存犬が渾に継承しHP割合を維持', null, '死亡犬・既存の渾・死亡鵺の記録で再召喚を制限', 'canSummon / dogStats / inheritDogs'],
        ['04', [1], '嵌合暗翳庭の補正', '発動点の縦横±2の領域内', '伏黒の術式威力×1.3、所有召喚の基本威力×1.25、敵の通常移動コスト+1', '25T', '1戦1回。重複領域の移動コスト加算は一度', 'cell / inDomain / damage / distances'],
        ['05', [2], '釘の設置と消費', '釘設置・簪・迎撃簪', '自分の釘を設置し、簪で十字1を攻撃', '固定の期限なし', '最大6本、超過時は最古を除去。迎撃の発火と消費で釘選択条件が異なる', 'cell / finishAttack / intercepts / moveReact'],
        ['06', [2], '印', '釘飛ばしが対象に命中', '印を付与し、共鳴りで消費', '30T、再付与で更新', '対象側に保持し、付与者別には管理しない', 'legalTarget / finishAttack'],
        ['07', [3], 'T100以降の補正', 'T100以上', '手番初期AP+1、物理威力×1.25・術式威力×1.2、CE×0.8切り捨て', 'T100以降', '黒閃とCE割引を二重適用しない', 'next / damage / ceCost'],
        ['08', [4], '防御・衝突の軽減', '通常ガードまたは強制移動の衝突', 'ガード後0.4倍、衝突のHP減少半分', null, null, 'finishAttack / push'],
        ['09', [4], '呪力強化', '自分に呪力強化を使用', 'DEF/RES×1.3', '25Tまたは次の自手番開始まで', '再使用で期限を更新', 'cell / damage / next'],
        ['10', [5], '赤鱗躍動', '自分に赤鱗躍動を使用', '物理威力×1.3、対物理DEF×1.2、SPD×1.25、MOV+1', '残回数3、発動手番の終了から減少', '再使用は残回数を更新', 'cell / damage / speed / mov / end'],
        ['11', [5], '血液', 'BL消費のある技を使用', 'BLを消費。初期100', null, '不足時は使用不可。通常戦闘の自動回復なし', 'unit / affordable / pay'],
        ['12', [8], '呪具と対象条件', '装備切り替え、呪具攻撃、位置交換', '薙刀→游雲→刀。呪具攻撃の威力側×1/1.3/1.1', '次の切り替えまで', '能動不義遊戯の対象外。反応版では選択可。木根相手では射程制限の順序が異なる', 'cell / damage / legalTarget / swaps / curseTarget'],
        ['13', [9], '喉耐久と反動', '呪言を解決', '喉消費は技別基礎値＋追加対象ごとに6、HPを消費値÷5の切り上げ分減らす', '喉に固定の期限なし', '喉0で呪言不可、25以下でAP4以上の呪言不可。のど薬は2回', 'affordable / finishAttack / cell'],
        ['14', [10], '核切り替え', '核切り替えを使用', '通常とゴリラを交互に切り替え、ATK・DEF・RES・SPDを置換', '次の切り替えまで', 'ゴリラ専用技あり。固定値代入は調整値を上書きする', 'cell / affordable'],
        ['15', [10], '核による復帰', '初回のHP0以下を死亡判定で検出', 'HPを最大の25%（切り捨て）へ復帰', null, '一戦一度。ほかのフィールドは維持', 'dead'],
        ['16', [MAHITO], '魂の形状維持', '対象が真人で、虎杖・術式以外の攻撃ダメージが1超', 'ガード後の40%切り捨てを上限に、残CEで肩代わり', null, '少なくとも1ダメージは残る。HP直接損失は対象外。肩代わり1HPにつきCE1', 'shapeReduction / attackDamage'],
        ['17', [MAHITO], '魂損傷', '無為転変をガードせず生存', '対象に最大3段階。期限内の後続無為転変に1段階あたり8加算', '40T、再付与で更新', '段階は対象単位。初撃即死分岐なし', 'curseStatus / curseDamage'],
        ['18', [JOGO], '火傷', '火炎放射・火山噴火・設置噴火・炎熱迎撃で非ガードかつ生存', '5の倍数ティックに4ダメージ', '15T、既存期限より長い方を採用', '段階加算なし。火礫蟲では付与されない', 'curseStatus / curseTick'],
        ['19', [JOGO], '設置火山', '敵が設置マスに歩行・回避・跳躍類で入る', '火山を消費し十字1へ術式0.95・火傷、誤射あり', '設置は30T', '所有者ごと2基。別途の防御反応なし。所有者死亡時は無効', 'curseAction / triggerVolcano'],
        ['20', [HANAMI], '根による拘束', '根の拘束・根の迎撃で非ガードかつ生存、耐性時間外', '既存拘束より長い期限に更新', '能動8T・迎撃5T、根による再付与制限20T', 'すでに長い拘束を短縮しない', 'curseStatus'],
        ['21', [HANAMI], '呪いの種子', '付着中にCEを消費', 'HPを消費CEの半分切り上げ・上限8減少', '25T、期限内の再付与で延長なし', 'CE0なら無影響。HP1を下回らない', 'curseStatus / seedCost'],
        ['22', [HANAMI], '木根', '木根生成を使用', '移動と射線を遮るHP35・DEF/RES10の障害物', '25T', '所有者ごと2個。所有者死亡、期限、破壊で無効。単体ダメージ技で破壊可', 'curseAction / curseObjectAt / blocksTile'],
        ['23', [HANAMI], '花畑', '発動時に指定中心＋十字1内の敵', '基本威力側×0.8。通常反撃・逕庭拳追撃にも適用', '15T、期限内の再適用なし', '範囲は残らない。魂損傷加算や固定ダメージには適用されない', 'curseAction / damage / counterDamage'],
        ['24', ['bird'], '鵺の移動', '通常移動経路を探索', '壁を通過、森林・瓦礫の加算なし', null, '壁に停止できず、木根は通過不可', 'distances / cell'],
        ['25', ['transfigured'], '改造人間の寿命', '召喚から期限到達または所有者が戦闘不能', '消滅。生存個体がなく召喚のCDを満たせば再召喚可', '35T', '同じ所有者に生存1体まで。勝敗判定の生存数から除外', 'curseAction / curseTick / dead']
    ];

    // Presentation notes for branches that have no separate combat-data row.
    // Costs and cooldowns for related skills are resolved through the catalog.
    const abilityGuides = {
        '01': {category: '攻撃時', overview: '近接命中で集中をため、黒閃の命中後に能力を強化する。', highlight: '集中3で黒閃解禁',
            timing: '攻撃の効果を解決するとき。強化の残り回数は手番終了時に減る。',
            target: '虎杖悠仁・釘崎野薔薇・七海建人自身。集中の加算は最終対象との距離1が条件。',
            update: '集中は上限3。黒閃の対象が残っていれば、集中を0にして強化の残り回数を3にする。',
            interaction: '七海の呪力割引と黒閃の割引は同時に成立しても一重。強化の回数は発動した手番の終了時から減る。', skills: ['0:3', '2:5', '3:3']},
        '02': {category: '条件発動', overview: '反撃で集中を増やし、真人の呪力による肩代わりを受けずに攻撃できる。', highlight: '反撃で集中+1',
            timing: '反撃ダメージの解決時。または真人への攻撃の被ダメージ計算時。',
            target: '集中は虎杖自身。肩代わりの無効化は真人が虎杖から攻撃を受けたとき。',
            interaction: '反撃には通常の反撃成立条件が必要。肩代わりを無視しても真人の通常ガードなどは適用される。'},
        '03': {category: '特殊ルール', overview: '伏黒の式神の召喚数を管理し、玉犬の力を渾へ引き継ぐ。', highlight: '生存式神 最大2体／領域内で3体',
            timing: '召喚対象を選ぶとき。玉犬の継承は戦闘不能判定時。',
            target: '伏黒が所有する玉犬・鵺。渾へ継承するときは生き残った玉犬をその場で変える。',
            update: '継承前のHP割合を新しい最大HPに適用し、切り捨て・最低1。AP・RPは新しい上限までに収め、位置・CTを維持。',
            removal: '伏黒が戦闘不能になると所有する式神も消滅する。',
            interaction: '死亡した玉犬がいると白・黒は召喚できない。渾の直接召喚は死亡犬がちょうど1体かつ渾が未登録のとき。鵺は領域外では生存1体までで、死亡記録があると再召喚不可。', skills: ['1:1', '1:2', '1:3', '1:4']},
        '04': {category: '条件発動', overview: '固定された領域で術式と式神を強化し、敵の移動を重くする。', highlight: '5×5・25ティック',
            timing: '発動時に領域を作り、攻撃の威力計算・敵の移動経路探索・式神召喚時に判定する。',
            target: '発動地点を中心とする縦横±2マス。領域内の伏黒とその式神、領域内を通る敵の移動経路。',
            removal: '25ティックで効果終了。伏黒の移動によって領域の中心は移動しない。',
            interaction: '領域内の伏黒は生存式神上限3体。領域を出ても既存の式神を即座に整理する処理はない。', skills: ['1:7']},
        '05': {category: '特殊ルール', overview: '設置した釘を簪と迎撃簪の起点にする。', highlight: '所有者ごとに最大6本',
            timing: '釘設置時、簪の攻撃解決時、敵が迎撃圏へ移動したとき。',
            target: '自身が設置した釘。簪の攻撃範囲は釘の位置と上下左右1マスで、味方や自身も範囲に入る。',
            update: '同じマスにも設置可能。上限を超えると最も古い自分の釘を除去する。',
            removal: '簪や迎撃簪の解決で消費する。簪では指定地点にある自分の釘をまとめて除去する。', skills: ['2:2', '2:3']},
        '06': {category: '攻撃時', overview: '釘飛ばしで印を付け、共鳴りの対象にする。', highlight: '印30ティック',
            timing: '釘飛ばしの命中時、共鳴りの対象指定・効果解決時。',
            target: '釘飛ばしが命中したユニット。印のある対象に共鳴りを使える。',
            removal: '自然失効、または共鳴り命中時に消える。',
            interaction: '釘飛ばしをガードしても印は付く。共鳴りは回避不可だがガードは可能。', skills: ['2:1', '2:4']},
        '07': {category: '条件発動', overview: '戦闘が100ティックに達すると、行動ポイント・威力・呪力消費に補正がかかる。', highlight: '100ティック以降',
            timing: '手番開始時のAP補充、威力計算、技・迎撃の呪力消費計算。',
            target: '七海建人自身。AP+1は手番開始時、威力・呪力補正は該当する計算時に判定。',
            interaction: '離脱迎撃の呪力にも適用。黒閃との呪力割引は重複しない。'},
        '08': {category: '被攻撃時', overview: '通常ガードと、押し出しなどで起きた衝突のダメージを抑える。', highlight: '通常ガード後0.4倍',
            timing: '通常ガード成立後のダメージ計算、または強制移動による衝突時。',
            target: '東堂葵自身が受ける該当ダメージ。',
            resource: '通常ガードはRP1。衝突の半減自体には追加消費なし。',
            interaction: '衝突の半減はガードの0.4倍とは別の処理。'},
        '09': {category: '条件発動', overview: '術を使い、自身の物理・術式への防御を強化する。', highlight: 'DEF・RES ×1.3',
            timing: '呪力強化を使った直後から、該当する防御計算に適用する。',
            target: '東堂葵自身。', removal: '25ティックで失効するか、先に次の自手番が始まると解除される。', skills: ['4:3']},
        '10': {category: '行動終了時', overview: '発動後しばらく、物理戦闘と移動を強化する。', highlight: 'SPD ×1.25／MOV +1',
            timing: '発動直後から有効。発動した手番を含め、加茂の手番終了ごとに残り回数が1減る。',
            target: '加茂憲紀自身。威力と防御の補正は物理の計算に限る。',
            removal: '残り回数が0になると終了する。', skills: ['5:1']},
        '11': {category: 'リソース連動', overview: '赤血操術の一部は呪力のほかに血液を消費する。', highlight: '血液100から開始',
            timing: '血液を必要とする技の使用可否判定と消費時。',
            target: '加茂憲紀自身。血液を使うのは赤縛・苅祓・穿血。',
            interaction: '赤縛の血液消費と拘束時間は別。血液が足りなくても、血液を使わない技は他の条件を満たせば使用可能。', skills: ['5:2', '5:3', '5:4']},
        '12': {category: '形態変化', overview: '装備によって呪具攻撃の威力・射程と使える技が変わる。', highlight: '薙刀 → 游雲 → 刀',
            timing: '戦闘開始時は薙刀。呪具切り替えの使用時、攻撃の対象指定・威力計算時に判定。',
            target: '禪院真希自身の装備と呪具攻撃。薙刀・游雲・刀で威力補正は順に×1・×1.3・×1.1。',
            update: '切り替えるごとに循環する。対ユニットの呪具攻撃の射程は薙刀2、游雲・刀1。',
            interaction: '位置交換では能動版の不義遊戯から除外されるが、反応版では対象に選べる。木根を攻撃する場合は先に木根の対象条件が適用される。', skills: ['8:0', '8:1']},
        '13': {category: 'リソース連動', overview: '呪言は喉を消耗し、巻き込む人数が増えるほど術者の反動も大きくなる。', highlight: '追加対象1体ごとに喉−6',
            timing: '呪言を解決するとき。対象がいなくても基礎分は消費する。',
            target: '狗巻棘自身の喉耐久とHP。ガードしたユニットも消費計算の対象数に含む。',
            resource: '喉消費の基礎は動くな8、止まれ12、眠れ20、ぶっとべ15、潰れろ25。HP反動は計算上の喉消費を5で割って切り上げる。',
            interaction: '喉25以下ではAP4以上の呪言が使えない。喉が0でものど薬や打撃は別の使用条件で判定する。', skills: ['9:6']},
        '14': {category: '形態変化', overview: '通常形態とゴリラ形態を切り替える。', highlight: 'ゴリラ形態で専用技を解禁',
            timing: '核切り替えを使ったとき。戦闘開始時は通常形態。',
            target: 'パンダ自身。物理攻撃力・物理防御力・術式防御力・行動速度を切り替える。',
            update: '通常へ戻すと4項目を通常形態の固定値に戻す。他の数値は保持する。',
            interaction: '激震掌・ゴリラ連撃はゴリラ形態のみ。形態の定数で開発版の調整値を置換する。', skills: ['10:3']},
        '15': {category: '条件発動', overview: '一度だけ、戦闘不能になる場面から復帰する。', highlight: '最大HPの25%で復帰',
            timing: '初回のHP0以下を戦闘不能判定で検出したとき。',
            target: 'パンダ自身。',
            interaction: '自動発動。核切り替えの使用とは別で、復帰時に形態や残りの資源をリセットする処理はない。'},
        '16': {category: '被攻撃時', overview: '対象となる攻撃ダメージの一部を、真人の残り呪力で肩代わりする。', highlight: 'ガード後のダメージから最大40%',
            timing: 'ガードによる補正と切り捨ての後、HPから攻撃ダメージを引く前。',
            target: '真人自身。虎杖からの攻撃、術式、直接HPを減らす効果には適用しない。',
            resource: '肩代わりしたダメージ1につきCE1。実際の肩代わりは40%切り捨て・残CE・ダメージから1を引いた値のうち最小。',
            interaction: '呪力を使う防御反応を選んだ場合は支払い後のCEで判定する。肩代わりの消費は呪いの種子の対象になる。'},
        '17': {category: '攻撃時', overview: '無為転変で魂損傷を重ね、次の無為転変を強化する。', highlight: '最大3段階／1段階につき+8',
            timing: '命中時に付与する。加算は今回付与する段階を含めず、その攻撃の威力計算で行う。',
            target: '無為転変をガードせず、生き残った対象。',
            removal: '更新されずに40ティック経過すると有効段階が失効する。',
            interaction: '追加ダメージもガード時に軽減される。花畑の基本威力低下は魂損傷の固定加算には適用されない。', skills: ['11:4']},
        '18': {category: '攻撃時', overview: '一部の炎の技をガードせずに受けると、一定間隔でHPが減る。', highlight: '5の倍数ティックに4ダメージ',
            timing: '攻撃解決時に付与する。ダメージは火傷中に戦闘時間が5の倍数を通過したとき。',
            target: '対象技に当たり、ガードせず生き残ったユニット。範囲攻撃の誤射でも付く。',
            removal: '期限に達すると加算ダメージは止まる。',
            interaction: '火礫蟲は火傷を付与しない。設置火山や炎熱迎撃による火傷にも同じ期限処理を使う。'},
        '19': {category: '特殊ルール', overview: '敵の進入に反応して、設置した火山が周囲を攻撃する。', highlight: '同時2基／設置30ティック',
            timing: '通常移動・回避・跳躍などで敵が設置マスに到達したとき。',
            target: '火山のマスと上下左右1マス。敵味方を区別せず、所有者も対象になり得る。',
            removal: '噴火で消費、設置から30ティックで期限切れ、または所有者が倒れると無効。',
            interaction: '設置噴火に専用のガード・反撃は発生しない。押し出し・位置交換では進入判定を行わない。', skills: ['12:4']},
        '20': {category: '攻撃時', overview: '根で移動を制限する。対象には根の拘束を連続で受けない期間がある。', highlight: '能動8／迎撃5ティック',
            timing: '根の拘束と根の迎撃の解決時。ガードしていない生存対象で、根による再付与制限中でない場合。',
            target: '技または迎撃が命中したユニット。',
            update: '根による再付与は20ティック制限。既存の拘束の期限と新しい期限の長い方を残す。',
            interaction: '拘束は通常移動・回避・跳躍を制限する。攻撃や押し出しなどの強制移動は止めない。', skills: ['13:2']},
        '21': {category: 'リソース連動', overview: '種子が付いた対象は、呪力を使うとHPを失う。', highlight: '1回最大8HP／HP1未満にならない',
            timing: '技の解決で付着し、その後の対象の呪力消費ごとに判定する。',
            target: '呪いの種子をガードせず、生き残ったユニット。',
            resource: '消費CEの半分を切り上げたHPを失う。1回8HPが上限で、HP1は残る。',
            removal: '付着から25ティック。期限内の再付着は延長しない。',
            interaction: 'CE消費0なら発動しない。呪力を使う反応と真人の肩代わりにも適用される。', skills: ['13:3']},
        '22': {category: '特殊ルール', overview: '攻撃で破壊できる障害物を作り、通路と射線を遮る。', highlight: 'HP35／同時2個',
            timing: '空きマスに木根生成を使ったとき。',
            target: '射線が通る設置マス。木根はDEF・RES各10の対象として単体ダメージ技で攻撃できる。',
            removal: '設置から25ティックで期限切れ、HP0で破壊、または所有者が倒れると無効。',
            interaction: '射線、通常移動、強制移動を遮る。木根を攻撃しても技の付随効果や反応は発生しない。', skills: ['13:4']},
        '23': {category: '条件発動', overview: '発動時に範囲内にいる敵の基本威力を下げる。', highlight: '基本威力 ×0.8／15ティック',
            timing: '花畑の発動時に状態を付与し、その後の対象の威力計算で適用する。',
            target: '指定マスと上下左右1マスにいる敵。範囲判定は発動時の一度だけ。',
            update: '期限内の再適用は延長しない。設置物は残らず、重ねがけで倍率も増えない。',
            interaction: '通常反撃と逕庭拳の追撃にもかかる。魂損傷の加算値、衝突、火傷などの固定値は別処理。', skills: ['13:5']},
        '24': {category: '特殊ルール', overview: '召喚された鵺は、通常移動で地形を越えやすい。', highlight: '壁を通過できる',
            timing: '鵺の通常移動の経路とAPを計算するとき。',
            target: '鵺自身の経路。森林・瓦礫の追加コストを受けない。',
            interaction: '壁の上に停止はできない。木根は通過できない。'},
        '25': {category: '特殊ルール', overview: '改造人間は時間経過や召喚者の戦闘不能で消滅する。', highlight: '35ティック／同時1体',
            timing: '戦闘時間を進めるとき、または戦闘不能を判定するとき。',
            target: '真人が召喚した改造人間。',
            removal: '召喚から35ティック経過、または所有者が戦闘不能で消滅する。',
            interaction: '生存個体がいなければ、関連技の使用条件を満たした後に再召喚できる。勝敗の生存数には数えない。', skills: ['11:5']}
    };

    // Legacy timings and contextual rules live inside combat branches. This
    // table describes those branches without rewriting the combat definitions.
    const legacyCooldown = {resonance: 15, rubble: 20, line: 15};
    const magicKinds = new Set([
        'magic', 'mark', 'resonance', 'blast', 'pushmagic', 'bind', 'bleed', 'line',
        'soulTouch', 'flameLine', 'eruption', 'emberInsect', 'rootLine', 'rootBind', 'curseSeed'
    ]);
    // target, range shape, extra condition, effect and exception.
    const skillRules = {
        physical: ['unit', 'single', '生存する非自己ユニットと射線', null, null],
        magic: ['unit', 'single', '生存する非自己ユニットと射線', null, null],
        double: ['unit', 'single', '生存する非自己ユニットと射線', '基本物理に術式追撃を加算', '追撃には森林減算なし'],
        jump: ['empty', 'destination', '拘束なし、着地先が空き', '途中障害物を越えて直接移動', '歩行迎撃なし。着地の火山は発動'],
        black: ['unit', 'single', '集中3、射線あり', '命中で集中0・黒閃強化3', '空振りなら集中維持'],
        dogWhite: ['empty', 'destination', '同種登録なし、死亡犬なし、召喚上限内', '玉犬・白を召喚', '中間射線不要'],
        dogBlack: ['empty', 'destination', '同種登録なし、死亡犬なし、召喚上限内', '玉犬・黒を召喚', '中間射線不要'],
        dog: ['empty', 'destination', '死亡犬が1体、渾が未登録、召喚上限内', '玉犬・渾を召喚', '生存犬がいれば継承経路あり'],
        bird: ['empty', 'destination', '死亡鵺なし、召喚上限内。領域外では既存生存鵺なし', '鵺を召喚', '中間射線不要'],
        pull: ['unit', 'single', '生存する非自己ユニット、射線不要', '拘束10T、引き寄せ2マス', '直接ダメージ0。衝突とガードは別判定'],
        pushmagic: ['unit', 'single', '生存する非自己ユニット、射線不要', '押し出し2マス', '召喚ユニットは作らない'],
        domain: ['self', 'square', '未使用、一戦1回', '固定中心5×5の領域を25T生成', '領域内補正と移動コストは固有04参照'],
        mark: ['unit', 'single', '生存する非自己ユニットと射線', '対象の印を30Tへ更新', null],
        nail: ['empty', 'destination', '空きマス', '釘を設置。各所有者6本を超えると最古を削除', '同一マスに複数設置可能'],
        blast: ['ownNail', 'cross', '所持者自身が設置した釘が射程内', '指定した釘を消費、十字1に攻撃', '射線不要、誤射あり'],
        resonance: ['markedUnit', 'single', '有効な印のある生存非自己ユニット', '命中で印を消費', '回避不可。ガード・条件を満たす反撃は可'],
        ratio: ['unit', 'single', '生存する非自己ユニットと射線', '対象DEFを0.5倍して計算', 'パンダの激震掌は0.3倍'],
        rubble: ['wall', 'square', '射程内の壁', '3×3の壁を瓦礫に変更し攻撃、対象CT−20', '射線不要、誤射あり'],
        push: ['unit', 'single', '生存する非自己ユニットと射線', '押し出し2マス', '衝突は別ダメージ'],
        swap: ['twoUnits', 'single', '射程内の別々の生存2体', '位置を交換', '能動版は真希を除外。反応版とは条件が異なる'],
        buff: ['self', 'self', '自分を指定', 'DEF/RES×1.3', '25Tまたは次の自手番まで'],
        scale: ['self', 'self', '自分を指定', '赤鱗躍動を残回数3に更新', '発動手番の終了時から減少'],
        bind: ['unit', 'single', '生存する非自己ユニットと射線', '拘束10T', 'BL消費と拘束時間は別'],
        bleed: ['unit', 'single', '生存する非自己ユニットと射線', '出血15T', '5の倍数ティックに3ダメージ'],
        line: ['direction', 'line', '上下左右の方向', '最大7を貫通し出血15T', '壁・木根・盤外で停止、誤射あり'],
        weapon: ['unit', 'single', '生存する非自己ユニットと射線', '装備に応じて威力と実効射程が変化', '薙刀は2、游雲と刀は1。木根への攻撃は先行分岐で判定'],
        weaponSwitch: ['self', 'self', '自分を指定', '薙刀→游雲→刀→薙刀', null],
        sweep: ['cell', 'diamond', '薙刀装備、自身以外の指定マス', '自身のマンハッタン距離2を攻撃', '射線不要、自己を除き誤射あり'],
        voiceBind: ['direction', 'fan', '喉耐久あり、上下左右の方向', '喉消費基礎8。未拘束かつ非ガードの対象を拘束15T', '誤射あり、射線不要'],
        voiceStop: ['self', 'diamond', '喉耐久あり、自分を指定', '喉消費基礎12。距離3内、自己を除く非ガード対象のCT−30', '誤射あり、射線不要'],
        voiceSleep: ['direction', 'fan', '喉耐久26以上、上下左右の方向', '喉消費基礎20。非ガード・未睡眠者に睡眠20TとCT−40、手番AP−2', '誤射あり。正のダメージで睡眠解除'],
        voicePush: ['direction', 'line', '喉耐久あり、上下左右の方向', '喉消費基礎15。幅3・長さ5、非ガードで2マス押す', '誤射あり、射線不要'],
        voiceCrush: ['cell', 'square', '喉耐久26以上、指定点', '喉消費基礎25。指定点3×3を攻撃、自分は除外', '誤射あり、射線不要'],
        medicine: ['self', 'self', '自分を指定、残り回数あり', '喉40回復、上限100', '最大2回'],
        pandaGuard: ['self', 'self', '自分を指定', 'DEF/RES×1.3、25T', '再使用で期限更新'],
        pandaSwitch: ['self', 'self', '自分を指定', '形態を切り替え、4能力値を置換', '固定値に置換。調整値を上書きする'],
        shapeBlade: ['unit', 'single', '生存する非自己ユニットと射線', null, null],
        shapeReach: ['unit', 'single', '生存する非自己ユニットと射線', null, null],
        curseLeap: ['empty', 'destination', '拘束なし、着地先が空き', '途中障害物を越えて直接移動', '歩行迎撃なし。着地の火山は発動'],
        soulTouch: ['unit', 'single', '生存する非自己ユニットと射線', '魂段階×8を加算し、非ガードかつ生存なら魂損傷', '上限3、40Tへ更新。初撃即死分岐なし'],
        transfigure: ['empty', 'destination', '生存する既存改造人間なし、着地先が空き', '改造人間を召喚、寿命35T', '中間射線不要'],
        flameLine: ['direction', 'line', '上下左右の方向', '最大射程まで貫通、非ガード生存者に火傷', '誤射あり、壁・木根・盤外で停止'],
        eruption: ['cell', 'cross', '射線の通る中心', '十字1に攻撃、非ガード生存者に火傷', '誤射・自傷あり'],
        emberInsect: ['unit', 'single', '生存する非自己ユニットと射線', null, '火傷なし'],
        volcano: ['empty', 'destination', '射線の通る空地、同じマスに火山なし', '火山を設置。敵の進入で十字1を誤射・火傷付き攻撃', '最大2個、30T。誘発は反応不可'],
        rootLine: ['direction', 'line', '上下左右の方向', '最大射程まで貫通', '誤射あり、壁・木根・盤外で停止。拘束なし'],
        rootBind: ['unit', 'single', '生存する非自己ユニットと射線', '非ガード生存・根耐性時間外なら拘束8T', '根による再付与制限20T'],
        curseSeed: ['unit', 'single', '生存する非自己ユニットと射線', '非ガード生存・未付着なら種子25T', '再付着で延長なし'],
        rootWall: ['empty', 'destination', '射線の通る空地、火山なし', 'HP35の木根を設置', '最大2、25T。木根は射線と移動を遮断'],
        flowerField: ['cell', 'cross', '射線の通る中心', '発動時の十字1内の敵の基本威力側×0.8、15T', '非残留・再適用で延長なし。反応なし']
    };

    const nonAttackKinds = new Set([
        'jump', 'dogWhite', 'dogBlack', 'dog', 'bird', 'domain', 'nail', 'swap',
        'buff', 'scale', 'weaponSwitch', 'medicine', 'pandaGuard', 'pandaSwitch',
        'curseLeap', 'transfigure', 'volcano', 'rootWall', 'flowerField'
    ]);
    const skillExceptions = {
        '8:3': ['游雲装備のみ', '呪具攻撃の装備威力補正を重ねない'],
        '8:4': ['刀装備のみ', '攻撃者の座標は変えない'],
        '10:4': ['ゴリラ形態のみ', '対象DEFを0.3倍する'],
        '10:5': ['ゴリラ形態のみ', '単一ダメージ処理']
    };

    // Base reactions and older intercepts have inline values in the HTML.
    const reactionRows = [
        ['guard', '防御', 'common', null, 1, 0, 10, '攻撃範囲内・攻撃者以外', 'ダメージ0.5倍。東堂は0.4倍', '解決中'],
        ['dodge', '回避', 'common', null, 2, 0, 20, '攻撃範囲内、拘束なし、退避先あり', '4近傍の空きマスへ退避', '即時', '共鳴りは回避不可。火山が発動し得る'],
        ['counter', '反撃', 'common', null, 2, 0, 30, '攻撃範囲内、攻撃者に隣接', 'max(1,ATK−DEF)を基準に反撃', '攻撃解決後', '双方生存・隣接を再確認。花畑と真人の軽減あり'],
        ['reaction-swap', '不義遊戯（反応）', 'special', [4], 2, 5, 25, '味方が攻撃範囲内、距離6以内に交換候補2体以上', '生存2体の位置交換', '即時', '本人の被弾不要。真希・敵味方・自分を選べる。壁・木根上を除く'],
        ['shapeGuard', null, 'special', null, null, null, 15, '真人が攻撃範囲内', '特殊ガード', '解決中', '肩代わりは反応CE支払い後に判定'],
        ['shapeDodge', null, 'special', null, null, null, 20, '真人が攻撃範囲内、共通回避条件', '4近傍の空きマスに回避', '即時', '共鳴り不可。火山が発動し得る'],
        ['shapeCounter', null, 'special', null, null, null, 30, '真人が攻撃範囲内、攻撃者に隣接', '物理倍率1.4の反撃', '攻撃解決後', '双方生存・隣接を再確認'],
        ['flameGuard', null, 'special', null, null, null, 15, '漏瑚が攻撃範囲内', '特殊ガード', '解決中'],
        ['barkGuard', null, 'special', null, null, null, 15, '花御が攻撃範囲内', '特殊ガード', '解決中'],
        ['nanami-intercept', '離脱迎撃', 'intercept', [3], 2, 8, 45, '歩行する敵が距離1→1超', '物理倍率1.4、DEF0.5倍', '即時', 'T100以降のCE補正あり'],
        ['dog-intercept', '離脱迎撃', 'intercept', ['dogWhite', 'dogBlack', 'dog'], 1, 0, 30, '歩行する敵が距離1→1超', '物理倍率0.7', '即時'],
        ['todo-intercept', '接近迎撃', 'intercept', [4], 2, 0, 30, '歩行する敵が距離1超→1', '物理倍率1.0', '即時'],
        ['bow-intercept', '弓術迎撃', 'intercept', [5], 3, 0, 30, '歩行する敵が距離5超→5以内、射線あり', '物理倍率1.5', '即時'],
        ['nail-intercept', '迎撃簪', 'intercept', [2], 2, 10, 35, '自身から6以内の釘に敵が距離1超→1以内', '術式倍率1.3、釘の十字1に誤射あり', '即時', '実行時、範囲内の最初の釘を選び直す。発動条件を満たした釘と異なり得る'],
        ['flame-intercept', null, 'intercept', [JOGO], null, null, null, '歩行する敵が距離1超→1、射線あり', '術式攻撃、火傷', '即時'],
        ['root-intercept', null, 'intercept', [HANAMI], null, null, null, '歩行する敵が距離2超→2以内、射線あり', '術式攻撃、根による拘束5T', '即時', '根の再付与制限20Tを共有']
    ];

    function makeSkill(unitId, index, row) {
        if (!Array.isArray(row) || typeof row[0] !== 'string' || !row[0]) return null;
        const [name, ap, ce, recovery, range, multiplier, kind, blood] = row;
        const id = unitId + ':' + index;
        const type = kind == null ? 'physical' : typeof kind === 'string' ? kind : '';
        const rule = Object.hasOwn(skillRules, type) ? skillRules[type] : null;
        const exception = skillExceptions[id];
        const isVoice = type.startsWith('voice');
        const isSpell = magicKinds.has(type) || isVoice;
        const hasResponse = rule ? !nonAttackKinds.has(type) : null;
        const cutIn = unitId >= MAHITO && unitId <= HANAMI && type !== 'physical' ||
            ['black', 'domain', 'line', 'resonance', 'swap', 'rubble'].includes(type) ||
            unitId === 0 && ['physical', 'double'].includes(kind) ||
            unitId === 1 && ['dog', 'dogWhite', 'dogBlack', 'bird', 'pull', 'pushmagic', 'domain'].includes(type);
        const cooldownTicks = rule ? (curseCooldowns[type] ?? legacyCooldown[type] ?? (isVoice ? 15 : 0)) : null;
        return {
            id, unitId, index, name, kind: typeof kind === 'string' ? kind : null,
            classification: !rule ? 'unknown' : nonAttackKinds.has(type) ? type
                : type === 'pull' || isVoice && multiplier === 0 ? 'effect' : isSpell ? 'magic' : 'physical',
            cost: {ap: finite(ap), ce: finite(ce), blood: blood === undefined ? 0 : finite(blood)},
            multiplier: finite(multiplier),
            range: finite(range),
            recovery: finite(recovery),
            cooldown: cooldownTicks === null ? null : {ticks: cooldownTicks,
                startsAt: cooldownTicks === 0 ? null : isVoice ? 'resolution' : 'use'},
            rules: rule ? {
                target: rule[0], shape: rule[1], conditions: exception ? [rule[2], exception[0]] : [rule[2]],
                effect: rule[3], exceptions: [rule[4], exception?.[1]].filter(Boolean),
                reactions: hasResponse ? offense : null,
                reactionMode: hasResponse ? 'conditional' : 'notApplicable'
            } : null,
            cutIn: cutIn ? {unitId, key: kind ?? null} : null
        };
    }

    function collectReactions() {
        return reactionRows.flatMap(row => {
            const [id, label, category, owners, rp, ce, recovery, trigger, effect, duration, exceptions] = row;
            const live = curseReactions[id];
            const intercept = id === 'flame-intercept' ? curseIntercept({i: JOGO}, 2, 1)
                : id === 'root-intercept' ? curseIntercept({i: HANAMI}, 3, 2) : null;
            const name = live?.name ?? intercept?.s[0] ?? label;
            return name ? [{
                id, name, category, owners: live ? [live.unit] : owners ? [...owners] : null,
                trigger, effect, duration, exceptions: exceptions ?? null,
                factor: live?.factor ?? intercept?.s[5] ?? null,
                range: intercept?.s[4] ?? null,
                cost: {ap: 0, rp: live?.rp ?? intercept?.rp ?? rp, ce: live?.ce ?? intercept?.s[2] ?? ce},
                ctPenalty: intercept?.s[3] ?? recovery,
                limit: category === 'intercept' ? '一移動につき一度' : '一攻撃につき一度',
                source: live || intercept ? 'curses.js' : 'index.html / developer.html'
            }] : [];
        });
    }

    function makeSummon([key, id, ownerId]) {
        // unit() allocates a detached object; it never inserts a unit on the board.
        // dogStats() only mutates that detached object.
        const u = unit(id, 0, 0, 0);
        if (id === 6) dogStats(u, key);
        const values = [u.max, u.atk, u.mag, u.def, u.res, u.spd, u.apmax, u.rpmax, u.ce, u.mov];
        return {key, id, ownerId, name: u.n, stats: statView(values), cost: 0, category: 'summon'};
    }

    function resourceInfo(id, characterStats) {
        const resources = [{id: 'ap', initial: characterStats.ap}, {id: 'rp', initial: characterStats.rp},
            {id: 'ce', initial: characterStats.ce}];
        // These starting fields are produced by the same allocator as the battle.
        const u = unit(id, 0, 0, 0);
        if ([0, 2, 3].includes(id)) resources.push({id: 'focus', initial: u.count, limit: 3});
        if (id === 5) resources.push({id: 'blood', initial: u.bl});
        if (id === 8) resources.push({id: 'weapon', initial: u.weapon, labels: ['薙刀', '游雲', '刀']});
        if (id === 9) resources.push({id: 'throat', initial: u.throat, limit: 100}, {id: 'medicineUses', initial: u.medicine, limit: 2});
        if (id === 10) resources.push({id: 'revived', initial: u.revived});
        return resources;
    }

    return () => {
        const abilities = abilityRows.map(([number, owners, name, trigger, effect, duration, limit, source]) => ({
            id: number, owners: [...owners], name, trigger, effect, duration, limit, source,
            exceptions: limit,
            cost: number === '16' ? {cePerMitigatedDamage: 1} : null,
            guide: abilityGuides[number] ?? null
        }));
        const reactions = collectReactions();
        const units = originalD.flatMap((row, id) => {
            if (!Array.isArray(row) || typeof row[0] !== 'string' || !row[0] || isSummoned(id)) return [];
            return [{key: id, id, name: row[0], stats: statView(row.slice(2)), cost: finite(row[1]), category: 'playable'}];
        }).concat(summons.map(makeSummon));
        const skills = [...new Set(units.map(u => u.id))].flatMap(id =>
            Array.isArray(originalS[id]) ? originalS[id].map((row, i) => makeSkill(id, i, row)).filter(Boolean) : []
        );
        const skillMap = new Map(skills.map(s => [s.id, s]));
        const entries = units.map(u => ({
            ...u,
            ...(u.category === 'summon' ? {summonSkillId: skills.find(s =>
                s.unitId === u.ownerId && s.kind === (u.key === 'transfigured' ? 'transfigure' : u.key))?.id ?? null} : {}),
            resources: resourceInfo(u.id, u.stats),
            skills: skills.filter(s => s.unitId === u.id).map(s => s.id),
            abilities: abilities.filter(a => a.owners.includes(u.key)).map(a => a.id),
            reactions: reactions.filter(r => !r.owners || r.owners.includes(u.key)).map(r => r.id),
            summons: summons.filter(row => row[2] === u.id).map(row => row[0]),
            forms: u.id === 10 ? [{id: 'gorilla', changes: {atk: 52, def: 22, res: 16, spd: 11}, source: 'cell/pandaSwitch'}] : [],
            artwork: {unitId: u.id, dogKind: u.id === 6 ? u.key : null, slots: ['portrait', 'face', 'sprite']}
        }));
        const entryMap = new Map(entries.map(u => [u.key, u]));
        const abilityMap = new Map(abilities.map(a => [a.id, a]));
        const reactionMap = new Map(reactions.map(r => [r.id, r]));
        return freeze({
            entries, skills, abilities, reactions,
            getCharacter: key => entryMap.get(key) ?? null,
            getSkill: id => skillMap.get(id) ?? null,
            getAbility: id => abilityMap.get(id) ?? null,
            getReaction: id => reactionMap.get(id) ?? null,
            getArtwork(key, slot) {
                const entry = entryMap.get(key);
                return entry?.artwork.slots.includes(slot) ? art(entry.id, slot, entry.artwork.dogKind ?? undefined) : null;
            },
            getCutIn(skillId) {
                const ref = skillMap.get(skillId)?.cutIn;
                return ref ? cutArt(ref.unitId, ref.key ?? undefined) : null;
            }
        });
    };
})();

const encyclopediaSortFields = {
    cost: entry => entry.cost,
    hp: entry => entry.stats.hp,
    atk: entry => entry.stats.atk,
    mag: entry => entry.stats.mag,
    spd: entry => entry.stats.spd
};
const encyclopediaNameOrder = new Intl.Collator('ja');
const encyclopediaStatLabels = [
    ['hp', '体力'], ['atk', '物理攻撃'], ['mag', '術式攻撃'], ['def', '物理防御'], ['res', '術式耐性'],
    ['spd', '素早さ'], ['ap', '行動力'], ['rp', '反応力'], ['ce', '呪力'], ['mov', '移動力']
];
const encyclopediaStatHelp = [
    ['cost', '編成コスト', 'チーム編成時に加算されるコスト。標準ルールの合計上限は100。'],
    ['hp', '体力', '標準の最大HP。戦闘では現在HPがダメージなどで変動する。'],
    ['atk', '物理攻撃力', '物理技の威力計算に使う基礎値。最終ダメージは技倍率や相手のDEFなどで変わる。'],
    ['mag', '術式攻撃力', '術式の威力計算に使う基礎値。最終ダメージは技倍率や相手のRESなどで変わる。'],
    ['def', '物理防御力', '物理ダメージの計算で差し引く基礎値。技や状態によって補正される。'],
    ['res', '術式防御力', '術式ダメージの計算で差し引く基礎値。技や状態によって補正される。'],
    ['spd', '行動速度', 'ティックごとのCT加算に使う基礎値。CTが100以上になると行動候補に入る。'],
    ['ap', '行動ポイント', '標準の手番開始時AP。移動や技に消費し、手番開始時の条件で変動する。'],
    ['rp', 'リアクションポイント', '標準のRP上限。手番終了時に残ったAPから上限まで補充され、防御・回避・迎撃などに使う。'],
    ['ce', '呪力', '戦闘開始時の標準CE。術式や一部の反応・能力に消費する。'],
    ['mov', '移動力', '経路コストを移動APに換算する基礎値。経路コストをMOVで割り、切り上げた分のAPを使う。']
];
const encyclopediaResourceNames = {
    focus: '集中', blood: '血液（BL）', weapon: '装備', throat: '喉耐久',
    medicineUses: 'のど薬の使用回数', revived: '核による復帰'
};

function encyclopediaClassification(entry) {
    return [MAHITO, JOGO, HANAMI].includes(entry.id) ? '特級呪霊' : '';
}

function filterEncyclopediaRoster(entries, {query = '', sort = 'initial', descending = false, cost = '', classification = ''} = {}) {
    const normalize = value => value.normalize('NFKC').replace(/\s+/g, '').toLocaleLowerCase('ja');
    const needle = normalize(query);
    const filtered = entries.filter(entry => entry.category === 'playable' &&
        normalize(entry.name).includes(needle) && (cost === '' || String(entry.cost) === cost) &&
        (classification === '' || (encyclopediaClassification(entry) || 'unclassified') === classification));
    if (sort === 'name') return filtered.sort((a, b) => encyclopediaNameOrder.compare(a.name, b.name));
    if (!Object.hasOwn(encyclopediaSortFields, sort)) return filtered;
    const value = encyclopediaSortFields[sort];
    return filtered.sort((a, b) => {
        const x = value(a), y = value(b);
        if (x == null) return y == null ? 0 : 1;
        if (y == null) return -1;
        return descending ? y - x : x - y;
    });
}

const encyclopediaListCSS = `
.ct-codex {
    --codex-ink: #eef1fa; --codex-muted: #b5bbd0; --codex-edge: #39334d;
    --codex-purple: #bca3ff; --codex-mint: #92e3d2;
    color: var(--codex-ink); display: flex; flex-direction: column;
    margin: 8px auto 0; max-width: 1360px;
}
main:has(> #titleExtra:not([hidden]) > .ct-codex) > h1 { display: none; }
.ct-codex .ct-codex-heading {
    align-items: center; border-bottom: 1px solid var(--codex-edge); display: flex;
    gap: 18px; justify-content: space-between; margin-bottom: 14px; padding: 0 4px 12px;
}
.ct-codex h2, .ct-codex h3, .ct-codex p { margin: 0; }
.ct-codex h2 { font: 700 clamp(24px, 3vw, 35px)/1.2 Georgia, "Yu Mincho", serif; letter-spacing: .08em; }
.ct-codex .ct-codex-count { color: var(--codex-muted); font-size: 13px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.ct-codex .ct-codex-layout { display: grid; gap: 14px; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); min-height: 0; }
.ct-codex .ct-codex-preview, .ct-codex .ct-codex-roster {
    background: linear-gradient(155deg, #181526, #121522 74%); border: 1px solid var(--codex-edge);
    border-radius: 14px; min-width: 0; overflow: hidden;
}
.ct-codex .ct-codex-preview {
    display: grid; grid-template-rows: auto minmax(150px, 1fr) auto auto;
    padding: clamp(12px, 1.6vw, 21px); position: relative;
}
.ct-codex .ct-codex-preview-head { align-items: start; display: flex; gap: 8px; justify-content: space-between; z-index: 1; }
.ct-codex .ct-codex-name { font: 700 clamp(24px, 3.1vw, 38px)/1.13 Georgia, "Yu Mincho", serif; letter-spacing: .035em; }
.ct-codex .ct-codex-preview p { color: var(--codex-purple); font-size: 13px; margin-top: 4px; }
.ct-codex .ct-codex-cost {
    background: #262039; border: 1px solid #68578e; border-radius: 5px; color: #eadfff;
    font-size: 12px; font-variant-numeric: tabular-nums; padding: 5px 8px; white-space: nowrap;
}
.ct-codex .ct-codex-portrait {
    align-items: center; background: radial-gradient(ellipse at 50% 62%, #413255 0%, #23233d 41%, transparent 72%);
    display: flex; justify-content: center; min-height: 0; overflow: hidden; position: relative;
}
.ct-codex .ct-codex-portrait::before {
    border: 1px solid #bca3ff38; border-radius: 50%; box-shadow: 0 0 0 12px #bca3ff09;
    content: ""; height: min(72%, 280px); aspect-ratio: 1; position: absolute;
}
.ct-codex .ct-codex-portrait .unit-art {
    display: block; width: 96%; height: 96%; max-width: 100%; max-height: 100%;
    object-fit: contain; object-position: center; position: relative; margin: 0;
}
.ct-codex .ct-codex-portrait span.unit-art {
    display: grid; place-items: center; font-size: clamp(58px, 10vw, 120px);
}
.ct-codex .ct-codex-stats { display: grid; gap: 5px; grid-template-columns: repeat(5, minmax(0, 1fr)); margin: 10px 0; }
.ct-codex .ct-codex-stat { background: #10131f; border: 1px solid #32354a; border-radius: 6px; min-width: 0; padding: 5px 3px; text-align: center; }
.ct-codex .ct-codex-stat dt { color: var(--codex-muted); font-size: 10px; line-height: 1.15; }
.ct-codex .ct-codex-stat dt span { display: block; color: var(--codex-mint); font-size: 11px; letter-spacing: .08em; }
.ct-codex .ct-codex-stat dd { font-size: clamp(16px, 1.8vw, 23px); font-variant-numeric: tabular-nums; font-weight: 700; line-height: 1.1; margin: 3px 0 0; }
.ct-codex .ct-codex-roster { display: flex; flex-direction: column; min-height: 0; padding: 12px; }
.ct-codex .ct-codex-controls { display: grid; gap: 7px; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0 0 10px; }
.ct-codex .ct-codex-search-row { display: grid; grid-column: 1 / -1; grid-template-columns: minmax(0, 1fr) auto auto; gap: 7px; align-items: end; }
.ct-codex label { color: var(--codex-muted); display: grid; font-size: 11px; gap: 3px; min-width: 0; }
.ct-codex .ct-codex-controls input, .ct-codex .ct-codex-controls select {
    background: #10131f; border: 1px solid #49425d; border-radius: 6px; color: var(--codex-ink);
    color-scheme: dark; font: inherit; font-size: 13px; min-height: 44px; min-width: 0; padding: 0 7px; width: 100%;
}
.ct-codex .ct-codex-controls input { font-size: 16px; }
.ct-codex button { font-family: inherit; min-height: 44px; }
.ct-codex .ct-codex-controls button { font-size: 12px; padding: 4px 7px; }
.ct-codex button:focus-visible, .ct-codex input:focus-visible, .ct-codex select:focus-visible { outline: 2px solid var(--codex-mint); outline-offset: -2px; }
.ct-codex .ct-codex-grid {
    align-content: start; display: grid; gap: 7px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 125px), 1fr));
    min-height: 0; overflow: auto; overscroll-behavior: contain; padding: 2px; scrollbar-color: #635378 #171727;
}
.ct-codex .ct-codex-card {
    background: linear-gradient(150deg,#28223e,#171927 80%); border: 1px solid #49405d; border-radius: 8px;
    color: var(--codex-ink); display: grid; gap: 3px; grid-template-rows: auto auto auto;
    justify-items: center; overflow: hidden; padding: 5px; text-align: center; width: 100%;
}
.ct-codex .ct-codex-card[aria-pressed="true"] {
    background: linear-gradient(150deg,#483764,#20243a 80%); border-color: var(--codex-purple);
    box-shadow: inset 0 0 0 1px #bca3ff6b;
}
.ct-codex .ct-codex-card b { font-size: 14px; line-height: 1.25; overflow-wrap: anywhere; }
.ct-codex .ct-codex-card small { color: var(--codex-muted); font-size: 10px; }
.ct-codex .ct-codex-card-art {
    align-items: center; background: radial-gradient(ellipse, #473657 0%, #251f38 66%, transparent 76%);
    display: flex; height: clamp(42px, 12dvh, 110px); justify-content: center; width: 100%;
}
.ct-codex .ct-codex-card-art .unit-art { display: block; height: 100%; width: 100%; max-width: 100%; max-height: 100%; object-fit: contain; }
.ct-codex .ct-codex-card-art span.unit-art { display: grid; place-items: center; font-size: 33px; }
.ct-codex .ct-codex-empty { color: var(--codex-muted); grid-column: 1 / -1; padding: 17px; }
@media (min-width: 820px) and (min-height: 520px) {
    main:has(> #titleExtra:not([hidden]) > .ct-codex) { display: flex; flex-direction: column; height: 100dvh; overflow: hidden; }
    main:has(> #titleExtra:not([hidden]) > .ct-codex) > .title-back { align-self: flex-start; }
    #titleExtra:has(> .ct-codex) { flex: 1; min-height: 0; }
    .ct-codex { height: calc(100% - 8px); }
    .ct-codex .ct-codex-layout { flex: 1; }
    .ct-codex .ct-codex-grid { grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); }
}
@media (min-width: 950px) and (max-width: 1250px) {
    .ct-codex .ct-codex-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 819px), (max-height: 519px) {
    .ct-codex .ct-codex-layout { grid-template-columns: minmax(0, 1fr); }
    .ct-codex .ct-codex-portrait { height: clamp(140px, 35dvh, 330px); }
    .ct-codex .ct-codex-grid { grid-template-columns: repeat(auto-fill, minmax(min(100%, 98px), 1fr)); }
}
`;

const encyclopediaProfileCSS = `
.ct-codex [hidden] { display: none !important; }
.ct-codex .ct-profile { display: flex; flex: 1; flex-direction: column; min-height: 0; }
.ct-codex .ct-profile-toolbar { align-items: center; display: flex; gap: 14px; margin-bottom: 12px; }
.ct-codex .ct-profile-toolbar h2 { font-size: clamp(22px, 2.7vw, 31px); }
.ct-codex .ct-profile-columns {
    display: grid; flex: 1; gap: 12px; grid-template-areas: "stats art legacy";
    grid-template-columns: minmax(0, 3fr) minmax(0, 4fr) minmax(0, 3fr); min-height: 0;
}
.ct-codex .ct-profile-stats, .ct-codex .ct-profile-art, .ct-codex .ct-profile-legacy {
    background: linear-gradient(145deg, #211b31, #121624 76%); border: 1px solid var(--codex-edge);
    border-radius: 12px; min-height: 0; min-width: 0; overflow: auto; overscroll-behavior: contain; padding: 12px;
    scrollbar-color: #635378 #171727;
}
.ct-codex .ct-profile-stats { grid-area: stats; }
.ct-codex .ct-profile-art { display: flex; flex-direction: column; grid-area: art; overflow: hidden; text-align: center; }
.ct-codex .ct-profile-legacy { grid-area: legacy; }
.ct-codex .ct-profile-stats h3 { font: 700 clamp(21px, 2.65vw, 34px)/1.12 Georgia, "Yu Mincho", serif; }
.ct-codex .ct-profile-stats .ct-profile-classification { color: var(--codex-purple); font-size: 13px; margin-top: 5px; }
.ct-codex .ct-profile-stats h4 { color: var(--codex-muted); font-size: 13px; margin: 11px 0 5px; }
.ct-codex .ct-profile-stat-list { display: grid; gap: 3px; margin: 0; }
.ct-codex .ct-profile-stat-row {
    align-items: center; background: #131420; border: 1px solid #34344a; border-radius: 6px;
    display: grid; gap: 5px; grid-template-columns: minmax(0, 1fr) auto; min-height: 32px; padding-right: 7px;
}
.ct-codex .ct-profile-stat-row:has(button[aria-pressed="true"]) { border-color: #8972b8; }
.ct-codex .ct-profile-stat-row dd { font-size: 15px; font-variant-numeric: tabular-nums; font-weight: 700; margin: 0; }
.ct-codex .ct-profile-stat-row button {
    align-items: center; background: none; border: 0; color: var(--codex-ink); display: grid;
    font-size: 11px; gap: 5px; grid-template-columns: 39px minmax(0, 1fr); min-height: 31px; padding: 3px 6px;
    text-align: left; width: 100%;
}
.ct-codex .ct-profile-stat-row button span:first-child { color: var(--codex-mint); font-size: 11px; font-weight: 800; }
.ct-codex .ct-profile-help {
    background: #211c31; border: 1px solid #514163; border-radius: 6px; color: var(--codex-muted);
    display: grid; font-size: 12px; gap: 2px; line-height: 1.45; margin-top: 7px; min-height: 50px; padding: 6px;
}
.ct-codex .ct-profile-help strong { color: var(--codex-purple); }
.ct-codex .ct-profile-resources { display: grid; font-size: 12px; gap: 5px; margin: 0; }
.ct-codex .ct-profile-resources div { display: flex; gap: 8px; justify-content: space-between; }
.ct-codex .ct-profile-resources dd { color: var(--codex-mint); font-weight: 700; margin: 0; text-align: end; }
.ct-codex .ct-profile-art .ct-codex-portrait { flex: 1; }
.ct-codex .ct-profile-art .ct-codex-portrait::before { height: min(74%, 260px); }
.ct-codex .ct-profile-art strong {
    color: var(--codex-ink); font: 700 clamp(27px, 4vw, 47px)/1.15 Georgia, "Yu Mincho", serif;
    letter-spacing: .07em; padding: 8px 0; text-shadow: 0 0 16px #a087df59;
}
.ct-codex .ct-profile-navigation { align-items: center; display: grid; gap: 6px; grid-template-columns: auto 1fr auto; }
.ct-codex .ct-profile-navigation output { color: var(--codex-muted); font-size: 12px; }
.ct-codex .ct-profile-legacy h3 { border-bottom: 1px solid var(--codex-edge); font-size: 18px; margin-bottom: 9px; padding-bottom: 7px; }
.ct-codex .ct-profile-legacy p { color: var(--codex-muted); font-size: 13px; line-height: 1.55; margin: 0 0 8px; }
.ct-codex .ct-profile-legacy .ct-profile-skill {
    background: #141624; border: 1px solid #34344a; border-radius: 6px; padding: 6px 8px;
}
.ct-codex .ct-profile-skill strong { color: var(--codex-ink); display: block; font-size: 13px; }
.ct-codex .ct-profile-skill span { font-size: 11px; }
.ct-codex .ct-profile-info-modes { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin: 0 0 9px; }
.ct-codex .ct-profile-info-modes button {
    background: #171627; border-color: #463c5d; color: var(--codex-muted); font-size: 12px;
    min-height: 44px; padding: 3px;
}
.ct-codex .ct-profile-info-modes button[aria-pressed="true"] { background: #302441; border-color: #9e82de; color: var(--codex-ink); }
.ct-codex .ct-ability-card, .ct-codex .ct-ability-resource {
    background: #151725; border: 1px solid #3a3652; border-radius: 8px; margin: 0 0 8px; overflow: hidden;
}
.ct-codex .ct-ability-card[open] { border-color: #796099; }
.ct-codex .ct-ability-card summary {
    cursor: pointer; display: grid; gap: 3px; list-style: none; padding: 9px 25px 9px 9px; position: relative;
}
.ct-codex .ct-ability-card summary::-webkit-details-marker { display: none; }
.ct-codex .ct-ability-card summary::after {
    color: var(--codex-purple); content: "+"; font-size: 17px; line-height: 1; position: absolute; right: 8px; top: 9px;
}
.ct-codex .ct-ability-card[open] summary::after { content: "−"; }
.ct-codex .ct-ability-card summary:focus-visible { outline: 2px solid var(--codex-mint); outline-offset: -2px; }
.ct-codex .ct-ability-category { color: var(--codex-purple); font-size: 11px; font-weight: 700; }
.ct-codex .ct-ability-card summary strong { color: var(--codex-ink); font-size: 15px; }
.ct-codex .ct-ability-highlight { color: var(--codex-mint); font-size: 12px; font-weight: 700; }
.ct-codex .ct-ability-overview, .ct-codex .ct-ability-facts dd, .ct-codex .ct-ability-resource dd {
    color: #cbd0e3; font-size: 12px; line-height: 1.55; margin: 0; overflow-wrap: anywhere;
}
.ct-codex .ct-ability-facts, .ct-codex .ct-ability-links { border-top: 1px solid #3a3652; margin: 0; padding: 8px 9px; }
.ct-codex .ct-ability-facts div + div, .ct-codex .ct-ability-resource div + div { margin-top: 7px; }
.ct-codex .ct-ability-facts dt, .ct-codex .ct-ability-resource dt, .ct-codex .ct-ability-links > strong { color: var(--codex-purple); font-size: 11px; font-weight: 700; }
.ct-codex .ct-ability-links ul { display: grid; gap: 5px; list-style: none; margin: 5px 0 0; padding: 0; }
.ct-codex .ct-ability-links li { display: grid; gap: 2px; }
.ct-codex .ct-ability-links b { color: var(--codex-ink); font-size: 12px; }
.ct-codex .ct-ability-links li span { color: var(--codex-muted); font-size: 11px; }
.ct-codex .ct-ability-resource { padding: 8px 9px; }
.ct-codex .ct-ability-systems h4 { color: var(--codex-ink); font-size: 14px; margin: 13px 0 7px; }
.ct-codex .ct-ability-resources h4 { color: var(--codex-ink); font-size: 14px; margin: 13px 0 7px; }
.ct-codex .ct-ability-resource .ct-ability-resource-title { color: var(--codex-mint); font-size: 13px; }
.ct-codex .ct-skill-metrics {
    display: grid; gap: 3px; grid-template-columns: repeat(2, minmax(0, 1fr)); margin: 4px 0 0;
}
.ct-codex .ct-skill-metrics div { background: #101321; border-radius: 4px; padding: 3px 5px; min-width: 0; }
.ct-codex .ct-skill-metrics dt { color: var(--codex-muted); font-size: 10px; }
.ct-codex .ct-skill-metrics dd {
    color: var(--codex-ink); font-size: 12px; font-weight: 700; margin: 0;
    font-variant-numeric: tabular-nums; overflow-wrap: anywhere;
}
.ct-codex .ct-skill-source { border-top: 1px solid var(--codex-edge); margin-top: 12px; padding-top: 8px; }
.ct-codex .ct-skill-source > summary { color: var(--codex-muted); cursor: pointer; padding: 8px 0; }
.ct-codex .ct-summon-skills h4 { color: var(--codex-ink); font-size: 14px; margin: 13px 0 7px; }
.ct-codex .ct-profile-info-modes {
    grid-template-columns: repeat(3, minmax(0, 1fr)); position: sticky; top: 0;
    background: #1a1829; z-index: 1; padding-bottom: 4px;
}
.ct-codex .ct-profile-info-modes button { font-size: 11px; overflow-wrap: anywhere; }
.ct-codex .ct-reaction-card { border-inline-start: 2px solid #64b9b5; scroll-margin-top: 52px; }
.ct-codex .ct-reaction-card.ct-intercept-card { border-inline-start-color: #dcaa69; }
.ct-codex .ct-reaction-card .ct-ability-category { color: var(--codex-mint); }
.ct-codex .ct-intercept-card .ct-ability-category { color: #f1c28a; }
.ct-codex .ct-reaction-section h4 { color: var(--codex-ink); font-size: 14px; margin: 10px 0 5px; }
.ct-codex .ct-reaction-section > p { font-size: 12px; }
.ct-codex .ct-range-open { color: var(--codex-mint); margin: 0 8px 8px; }
.ct-codex .ct-summon-link { color: var(--codex-mint); margin: 0 8px 8px; }
.ct-codex .ct-summon-list { display: grid; gap: 8px; }
.ct-codex .ct-summon-choice {
    display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 5px 12px;
    padding: 10px; border: 1px solid var(--codex-edge); border-radius: 9px; background: #211c34;
}
.ct-codex .ct-summon-choice .ct-summon-image { grid-row: span 4; align-self: center; }
.ct-codex .ct-summon-image .unit-art { display: block; width: 64px; height: 64px; margin: 0; object-fit: contain; }
.ct-codex .ct-summon-choice p { margin: 0; }
.ct-codex .ct-summon-choice button { justify-self: start; margin: 3px 0 0; }
.ct-codex .ct-summon-facts { padding: 10px; border: 1px solid var(--codex-edge); border-radius: 9px; }
.ct-codex .ct-summon-facts h4 { margin: 6px 0 10px; }
.ct-codex .ct-cut-list { display: grid; gap: 8px; }
.ct-codex .ct-cut-card { display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 10px; padding: 9px;
    border: 1px solid var(--codex-edge); border-radius: 9px; background: #211c34; }
.ct-codex .ct-cut-thumb { align-self: start; height: 60px; background: #10101c; border-radius: 5px; }
.ct-codex .ct-cut-thumb .unit-art { display: block; width: 100%; height: 100%; object-fit: contain; margin: 0; }
.ct-codex .ct-cut-card p { margin: 4px 0; }
.ct-codex .ct-cut-launch { color: var(--codex-mint); }
.ct-codex .ct-skill-card > .ct-cut-launch, .ct-codex .ct-summon-facts > .ct-cut-launch { margin: 0 8px 8px; }
.ct-codex .ct-cut-dialog { width: min(94vw, 980px); max-width: none; max-height: 96dvh; overflow: auto; overscroll-behavior: contain;
    background: #151624; border: 1px solid #746292; border-radius: 12px; color: var(--codex-ink); padding: 12px; }
.ct-codex .ct-cut-dialog:not([open]) { display: none; }
.ct-codex .ct-cut-dialog::backdrop { background: #070812ed; }
.ct-codex .ct-cut-dialog[open].is-fallback { position: fixed; inset: 0; margin: auto; z-index: 21000; box-shadow: 0 0 0 100vmax #070812ed; }
.ct-codex .ct-cut-dialog.is-large { width: 100%; height: 100dvh; max-height: 100dvh; border-radius: 0;
    padding: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right))
        max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.ct-codex .ct-cut-toolbar, .ct-codex .ct-cut-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.ct-codex .ct-cut-toolbar { justify-content: space-between; padding-bottom: 8px; }
.ct-codex .ct-cut-visual { position: relative; display: grid; place-items: center; isolation: isolate; overflow: hidden;
    height: clamp(140px, 54dvh, 560px); background: #070910; border: 1px solid var(--codex-edge); }
.ct-codex .is-large .ct-cut-visual { height: max(140px, calc(100dvh - 210px)); }
.ct-codex .ct-cut-picture { width: 100%; height: 100%; min-height: 0; display: grid; place-items: center; padding: 3%; box-sizing: border-box; }
.ct-codex .ct-cut-picture .unit-art { display: block; width: 100%; height: 100%; min-height: 0; max-height: 100%;
    object-fit: contain; object-position: center; margin: 0; }
.ct-codex .ct-cut-visual[data-glow] .ct-cut-picture .unit-art { filter: drop-shadow(0 0 18px var(--cut-accent)); }
.ct-codex .ct-cut-caption { position: absolute; right: 2%; bottom: 9%; max-width: 92%; padding: 6px 16px; color: white;
    text-align: right; border-block: 2px solid var(--cut-accent); background: #10131fe8; box-shadow: 0 0 14px var(--cut-accent);
    font-size: clamp(16px, 3.2vw, 36px); font-weight: 800; visibility: hidden; pointer-events: none; }
.ct-codex .ct-cut-visual.is-playing::before { content: ""; position: absolute; inset: 0; z-index: -1; background: #101425;
    animation: fxshade 1150ms both; }
.ct-codex .ct-cut-visual.is-playing .ct-cut-picture { animation: ctArt 1150ms both; }
.ct-codex .ct-cut-visual.is-playing .ct-cut-caption { visibility: visible; animation: ctTitle 1150ms both; }
.ct-codex .ct-cut-controls { margin-top: 10px; }
.ct-codex .ct-cut-status, .ct-codex .ct-cut-note { min-height: 1.4em; color: var(--codex-muted); font-size: 12px; margin: 6px 0; }
@media (prefers-reduced-motion: reduce) {
    .ct-codex .ct-cut-visual.is-playing::before, .ct-codex .ct-cut-visual.is-playing .ct-cut-picture,
    .ct-codex .ct-cut-visual.is-playing .ct-cut-caption { animation-duration: 1ms; }
}
.ct-codex .ct-range-dialog {
    width: min(94vw, 590px); max-width: none; max-height: 90dvh; overflow: auto;
    background: #151624; border: 1px solid #746292; border-radius: 12px; color: var(--codex-ink); padding: 13px;
}
.ct-codex .ct-range-dialog:not([open]) { display: none; }
.ct-codex .ct-range-dialog::backdrop { background: #070812d9; }
.ct-codex .ct-range-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.ct-codex .ct-range-toolbar h3 { font-size: 19px; }
.ct-codex .ct-range-body p { color: var(--codex-muted); font-size: 12px; margin: 8px 0; line-height: 1.5; }
.ct-codex .ct-range-controls, .ct-codex .ct-range-legend { display: flex; gap: 5px 10px; flex-wrap: wrap; align-items: center; font-size: 11px; margin: 8px 0; }
.ct-codex .ct-range-controls select { min-height: 44px; background: #232038; color: var(--codex-ink); border: 1px solid var(--codex-edge); padding: 3px; }
.ct-codex .ct-range-scroll { overflow: auto; }
.ct-codex .ct-range-grid {
    width: max-content; max-width: none; margin: 2px auto 4px; padding: 2px;
    display: grid; grid-template-columns: repeat(var(--range-cols), clamp(25px, 5vw, 30px)); gap: 2px;
}
.ct-codex .ct-range-cell {
    min-height: 0; aspect-ratio: 1; padding: 0; display: grid; place-items: center;
    border: 1px solid #3b4050; border-radius: 3px; background: #222634; color: #f6f6fa; font-size: 11px; font-weight: 700;
}
.ct-codex .ct-range-cell.zone { background: #3d275d; border-color: #9270c2; }
.ct-codex .ct-range-cell.candidate { border: 2px solid #e67585; }
.ct-codex .ct-range-cell.effect { background: #78441e; }
.ct-codex .ct-range-cell.support { background: #235b45; }
.ct-codex .ct-range-cell.user { background: #285a91; }
.ct-codex .ct-range-cell.wall { background: repeating-linear-gradient(135deg,#505363 0 4px,#2d303b 4px 8px); }
.ct-codex .ct-range-cell.selected { outline: 2px solid #fff; outline-offset: -3px; }
.ct-codex .ct-range-cell:focus-visible { outline: 2px dashed #92e3d2; outline-offset: -3px; }
@media (min-width: 820px) and (min-height: 520px) {
    .ct-codex .ct-profile-toolbar button { flex-shrink: 0; }
}
@media (max-width: 819px), (max-height: 519px) {
    .ct-codex .ct-profile-columns { grid-template-areas: "art" "stats" "legacy"; grid-template-columns: minmax(0, 1fr); }
    .ct-codex .ct-profile-art .ct-codex-portrait { flex: auto; }
    .ct-codex .ct-profile-stat-row button { min-height: 44px; }
}
`;

function encyclopediaProfileStats(entry) {
    return encyclopediaStatHelp.filter(([key]) => key !== 'cost' || entry.category !== 'summon').map(([key, label, explanation]) => ({
        key, label, explanation, value: key === 'cost' ? entry.cost : entry.stats[key]
    }));
}

function encyclopediaProfileResources(entry) {
    return entry.resources.filter(resource => Object.hasOwn(encyclopediaResourceNames, resource.id)).map(resource => ({
        label: encyclopediaResourceNames[resource.id],
        value: resource.labels?.[resource.initial] ?? (typeof resource.initial === 'boolean'
            ? (resource.initial ? '使用済み' : '未使用') : resource.initial ?? '—')
    }));
}

function encyclopediaProfileNeighbor(keys, key, offset) {
    const index = keys.indexOf(key);
    return index === -1 ? null : keys[index + offset] ?? null;
}

const encyclopediaResourceGuides = {
    focus: '最終対象との距離1で技が命中すると+1。虎杖の反撃でも+1。3に達すると黒閃を使用でき、黒閃が命中したとき0に戻る。空振りでは維持する。',
    blood: '赤縛・苅祓・穿血の使用で減る。必要量が足りない技は使えない。戦闘中に自然回復する処理はない。',
    weapon: '呪具切り替えで薙刀・游雲・刀を順に切り替える。呪具攻撃の実効射程・威力と、使用可能な技が装備で変わる。',
    throat: '呪言の基礎消費に、追加対象1体につき6を加える。HPにも反動がある。のど薬で40回復し、最大100。喉0では呪言不可、25以下ではAP4以上の呪言不可。',
    medicineUses: 'のど薬を使うと使用回数が1増える。対戦中は残り回数を補充する処理がなく、合計2回まで。',
    revived: '初回の戦闘不能判定で復帰した時に使用済みになる。以後、同じ戦闘で再発動しない。形態を切り替えても消費状態は戻らない。'
};

function encyclopediaAbilityView(catalog, entry) {
    const own = entry?.abilities ?? [];
    // Surface the summon's rules on the summoner, without rendering summon stats.
    const inherited = (entry?.summons ?? []).flatMap(key => catalog.getCharacter(key)?.abilities ?? []);
    const abilities = [...new Set([...own, ...inherited])].map(id => {
        const ability = catalog.getAbility(id);
        if (!ability) return null;
        const guide = ability.guide ?? {};
        return {
            ...ability,
            guide,
            relatedSkills: (guide.skills ?? []).map(id => catalog.getSkill(id))
                .filter(skill => skill?.unitId === entry.id)
        };
    }).filter(Boolean);
    const resources = (entry?.resources ?? []).filter(resource => Object.hasOwn(encyclopediaResourceGuides, resource.id))
        .map(resource => ({
            label: encyclopediaResourceNames[resource.id],
            initial: resource.labels?.[resource.initial] ?? (typeof resource.initial === 'boolean'
                ? (resource.initial ? '使用済み' : '未使用') : resource.initial),
            limit: resource.limit,
            description: encyclopediaResourceGuides[resource.id]
        }));
    return {abilities, resources};
}

function renderEncyclopediaAbilities(catalog, entry) {
    const {abilities, resources} = encyclopediaAbilityView(catalog, entry);
    const escape = titleEsc;
    const readable = value => escape(value).replace(/T(\d+)/g, '$1ティック').replace(/(\d+)T/g, '$1ティック');
    const summary = (label, value) => value == null || value === '' ? ''
        : `<div><dt>${label}</dt><dd>${readable(value)}</dd></div>`;
    if (!abilities.length && !resources.length) return '<p>掲載できる固有能力・固有リソースはありません。</p>';
    const systemCategories = ['特殊ルール', '形態変化'];
    const renderCard = ability => {
        const {guide, relatedSkills} = ability;
        const forms = ability.id === '14' && entry?.forms?.[0]?.changes;
        return `<details class="ct-ability-card" data-ability="${escape(ability.id)}">
            <summary>
                ${guide.category ? `<span class="ct-ability-category">${escape(guide.category)}</span>` : ''}
                <strong>${escape(ability.name)}</strong>
                ${guide.highlight ? `<span class="ct-ability-highlight">${readable(guide.highlight)}</span>` : ''}
                ${guide.overview ? `<span class="ct-ability-overview">${escape(guide.overview)}</span>` : ''}
            </summary>
            <dl class="ct-ability-facts">
                ${summary('発動条件', ability.trigger)}
                ${summary('タイミング', guide.timing)}
                ${summary('効果', ability.effect)}
                ${summary('対象・範囲', guide.target)}
                ${forms ? summary('ゴリラ形態', Object.entries(forms).map(([key, value]) => `${key.toUpperCase()} ${value}`).join(' / ')) : ''}
                ${summary('持続', ability.duration)}
                ${summary('消費・回復', guide.resource)}
                ${summary('重複・更新', guide.update)}
                ${summary('解除・失効', guide.removal)}
                ${summary('制限・例外', ability.limit)}
                ${summary('相互作用', guide.interaction)}
            </dl>
            ${relatedSkills.length ? `<div class="ct-ability-links"><strong>関連技の基本消費</strong><ul>
                ${relatedSkills.map(skill => `<li><b>${escape(skill.name)}</b><span>AP ${skill.cost.ap ?? '—'} / CE ${skill.cost.ce ?? '—'}${skill.cost.blood ? ` / 血液 ${skill.cost.blood}` : ''}${skill.cooldown?.ticks ? ` / 再使用 ${skill.cooldown.ticks}ティック` : ''}</span></li>`).join('')}
            </ul></div>` : ''}
        </details>`;
    };
    const regular = abilities.filter(ability => !systemCategories.includes(ability.guide.category));
    const systems = abilities.filter(ability => systemCategories.includes(ability.guide.category));
    return regular.map(renderCard).join('') + (systems.length ? `<section class="ct-ability-systems" aria-label="特殊仕様">
        <h4>特殊仕様</h4>${systems.map(renderCard).join('')}
    </section>` : '') + (resources.length ? `<section class="ct-ability-resources" aria-label="固有リソース">
        <h4>固有リソース</h4>
        ${resources.map(resource => `<dl class="ct-ability-resource">
            <div><dt class="ct-ability-resource-title">${escape(resource.label)}</dt><dd>${escape(resource.description)}</dd></div>
            ${summary('初期値', resource.initial)}
            ${summary('上限', resource.limit)}
        </dl>`).join('')}
    </section>` : '');
}

const encyclopediaSkillClasses = {
    jump: '移動技', curseLeap: '移動技', dog: '召喚技', dogWhite: '召喚技',
    dogBlack: '召喚技', bird: '召喚技', transfigure: '召喚技', domain: '領域技',
    nail: '設置技', volcano: '設置技', rootWall: '設置技', swap: '特殊技', pull: '特殊技',
    buff: '防御技', pandaGuard: '防御技', scale: '補助技', medicine: '補助技', flowerField: '妨害技',
    weaponSwitch: '装備切替', pandaSwitch: '形態変化'
};

// Nuances from the combat branches that are not fields of a skill definition.
const encyclopediaSkillNotes = {
    double: '術式追撃は MAG×0.8−相手RES を切り捨て、最低1。黒閃強化・花畑は追撃の威力にも適用し、東堂の強化は追撃に対するRESも増やす。物理と追撃は合算して一度にHPへ適用する。',
    jump: 'この跳躍は移動取消の対象。火山が起動した場合は取消履歴が消える。',
    black: '対象が残っていれば集中を消費して強化する。強化中は威力×1.2、行動速度×1.1、CE×0.8（切り捨て）。発動手番から自分の手番終了ごとに残り回数が減る。',
    dogWhite: '生存式神上限は通常2体。伏黒本人が領域内にいる場合は3体。伏黒が倒れると消滅する。',
    dogBlack: '生存式神上限は通常2体。伏黒本人が領域内にいる場合は3体。伏黒が倒れると消滅する。',
    dog: '生存式神上限は通常2体、伏黒が領域内なら3体。死亡犬が2体以上、または渾がすでに登録されている場合は直接召喚できない。',
    bird: '生存式神上限は通常2体、伏黒が領域内なら3体。領域内なら生存する鵺がすでにいても召喚できるが、死亡記録があると召喚できない。',
    pull: 'ガードしても拘束と引き寄せは適用する。引き寄せが障害物で止まると衝突によるHP減少が発生する。',
    pushmagic: 'ユニット指定では中間射線不要。木根を直接指定するときは射線が必要で、押し出しは発生しない。',
    domain: '伏黒の術式基本威力×1.3、領域内にいる所有式神の基本威力×1.25。敵の通常移動コスト+1。領域は発動地点に固定される。',
    mark: '印は対象に保持する。再命中時は期限を更新し、ガードしても付与する。',
    blast: 'ガードや回避の解決後に範囲内の生存者を攻撃し、同じ地点にある自分の釘をまとめて取り除く。',
    resonance: '印は付与者を区別しない。射程は定義上99マスで盤内に限る。ガードしても命中時に印を消費する。',
    rubble: '反応処理の後、指定地点の周囲3×3の壁マスを瓦礫に変える。CT減少はガードで防げない。',
    swap: '異なる2体を順に選ぶ。1体目の指定時点では消費せず、2体目の確定時に支払う。味方、敵、自分を選べる。真希を選べないのは能動版の条件。',
    buff: '発動後にDEFとRESを補正する。次の自手番開始でも解除される。',
    scale: '物理威力×1.3、対物理DEF×1.2、SPD×1.25、MOV+1。発動した手番を含めて、自分の手番終了ごとに残り回数を1減らす。',
    bind: '拘束中は通常移動・回避・跳躍が制限される。10ティックへの更新はガードでも防げない。',
    bleed: 'ガードしても出血を付与する。5の倍数ティックに3ダメージ。',
    line: '指定点で止まらず、向きに沿って最大7マスまで判定する。ガードしても出血を付与し、5の倍数ティックに3ダメージ。',
    weapon: '対ユニットの指定時は薙刀が最大2マス、游雲と刀が1マス。基本威力側は順に×1、×1.3、×1.1。木根の先行判定と、反応後の対象再判定では装備別の射程1制限を再適用しない。',
    sweep: '選んだマスではなく真希自身を中心に判定。自分を除く距離2以内の全生存者が対象。',
    voiceBind: '前方の距離をdとすると横の半幅はd÷2の切り捨て。ガードしていない対象で、拘束が切れている場合に付与する。',
    voiceSleep: '前方の距離をdとすると横の半幅はd÷2の切り捨て。正の攻撃ダメージを受けると睡眠が解除される。',
    voicePush: '固定幅3の直線範囲。対象がガードすると押し出しは起きない。衝突のHP減少は別処理。',
    pandaGuard: '再使用で持続期限を発動時点から25ティックに更新する。',
    pandaSwitch: '通常とゴリラを切り替え、ATK・DEF・RES・SPDを形態ごとの固定値に置換する。',
    curseLeap: '通常の歩行迎撃を経由しない。着地マスの火山は起動する。旧来の跳躍とは異なり移動取消の履歴を保持しない。',
    soulTouch: 'すでに有効な魂損傷の段階×8を加算した後にガードを計算する。非ガードの生存対象は最大3段階、期限を40ティックへ更新する。',
    transfigure: '同時1体まで。35ティック経過、または真人が倒れると消滅する。消滅後もクールダウンの経過が必要。',
    flameLine: '指定点で止まらず最大射程まで判定する。非ガードの生存対象に火傷。期限は既存と15ティック後の長い方で、5の倍数ティックに4ダメージ。',
    eruption: '火傷は非ガードの生存対象だけ。期限は既存と15ティック後の長い方で、5の倍数ティックに4ダメージ。',
    volcano: '設置時に直接ダメージはない。敵が移動・回避・跳躍で踏むと消費され、設置点の十字1へ術式倍率0.95で誤射と火傷。所有者が倒れると無効。',
    rootLine: '指定点で止まらず最大射程まで判定する。拘束の付与はない。',
    rootBind: '既存拘束を短縮しない。根の迎撃と20ティックの再付与制限を共有する。',
    curseSeed: '付着中のCE消費に応じ、消費量の半分を切り上げ、最大8のHP減少。HP1を下回らず、CE0なら発動しない。',
    rootWall: '所有者が倒れるか、HP0または期限切れで無効。直接攻撃を受ける場合はDEF・RES各10として計算する。',
    flowerField: '発動時点で範囲にいる敵だけに付与する。花畑は残留せず、効果中に再適用しても延長しない。'
};

const encyclopediaVoiceCosts = {voiceBind: 8, voiceStop: 12, voiceSleep: 20, voicePush: 15, voiceCrush: 25};
const encyclopediaWoodExcluded = new Set(['pull', 'resonance', 'blast', 'rubble', 'line', 'sweep', 'flameLine', 'rootLine', 'eruption']);

function encyclopediaSkillView(skill) {
    const kind = skill.kind ?? 'physical';
    const voiceCost = Object.hasOwn(encyclopediaVoiceCosts, kind) ? encyclopediaVoiceCosts[kind] : null;
    const {target, shape} = skill.rules ?? {};
    const damage = ['physical', 'magic'].includes(skill.classification) && skill.multiplier > 0;
    const attack = skill.rules?.reactionMode === 'conditional';
    const classification = Object.hasOwn(encyclopediaSkillClasses, kind) ? encyclopediaSkillClasses[kind]
        : attack && ['square', 'cross', 'line', 'diamond', 'fan'].includes(shape) ? (damage ? '範囲攻撃' : '範囲妨害')
        : kind === 'physical' || kind === 'magic' ? '通常攻撃'
        : damage ? '攻撃技' : '特殊技';
    const rangeMin = !target ? null : ['self', 'ownNail', 'twoUnits'].includes(target) ||
        ['voiceCrush', 'eruption', 'flowerField'].includes(kind) ? 0 : 1;
    const max = target === 'self' ? 0 : skill.range;
    const reach = max == null ? '未確認' : max === 0 ? '自分'
        : kind === 'weapon' ? `1〜${max}（装備別）` : `${rangeMin === max ? max : `${rangeMin}〜${max}`}マス`;
    const rangeNote = kind === 'weapon' ? '薙刀1〜2マス、游雲・刀1マス。木根の指定は別判定。'
        : target === 'self' && skill.range !== 0 ? `指定は自分。効果範囲は自分から距離${skill.range}以内。` : '';
    return {
        kind, voiceCost, damage, attack, classification, reach, rangeNote,
        min: rangeMin, max,
        woodTarget: damage && voiceCost === null && !encyclopediaWoodExcluded.has(kind) && target === 'unit'
    };
}

const encyclopediaSummonConditions = {
    dogWhite: '白の登録がなく、この伏黒が所有する死亡済みの玉犬がいないとき。',
    dogBlack: '黒の登録がなく、この伏黒が所有する死亡済みの玉犬がいないとき。',
    dog: 'この伏黒が所有する玉犬の死亡記録が1体で、渾がまだ登録されていないとき。残った玉犬から継承する経路もある。',
    bird: 'この伏黒の鵺に死亡記録がなく、領域外では生存中の鵺もいないとき。伏黒が自身の領域内にいる間は、生存鵺を複数召喚できる。',
    transfigured: '同じ真人が所有する生存中の改造人間がいないとき。'
};

function encyclopediaSummonButton(entry, fromSkill = false) {
    return `<button type="button" class="ct-summon-link" data-summon-detail="${titleEsc(entry.key)}">${fromSkill
        ? `${titleEsc(entry.name)}の詳細` : '詳細情報'}</button>`;
}

function encyclopediaCutInSkills(catalog, entry) {
    const ids = entry.category === 'summon' ? [entry.summonSkillId] : entry.skills;
    return ids.map(id => catalog.getSkill(id)).filter(skill => skill?.cutIn);
}

function encyclopediaCutInSource(skill) {
    const {unitId, key} = skill.cutIn;
    if (assetData.images[assetKey(unitId)]?.cutin) return {id: `${unitId}:override`, label: '端末登録の共通画像'};
    const builtIn = unitId === 0 ? yujiArt : unitId === 1 ? megumiArt : null;
    if (!builtIn) return {id: `${unitId}:sprite`, label: '戦闘画像を共用'};
    const slot = builtIn[key] ? key : 'normal';
    return {id: `${unitId}:${slot}`, label: slot === 'normal' ? 'キャラクター共通画像' : '技専用画像'};
}

function encyclopediaCutInCondition(skill) {
    if (skill.kind === 'black') return '集中3で能動技「黒閃」を使用したとき。通常打撃の演出とは別。';
    return skill.rules?.conditions?.filter(Boolean).join('。') || 'この技の使用時';
}

function encyclopediaCutInButton(skill) {
    return skill?.cutIn ? `<button type="button" class="ct-cut-launch" data-cut-in="${titleEsc(skill.id)}">カットインを鑑賞</button>` : '';
}

function renderEncyclopediaCutIns(catalog, entry) {
    const groups = new Map();
    for (const skill of encyclopediaCutInSkills(catalog, entry)) {
        const source = encyclopediaCutInSource(skill);
        if (!groups.has(source.id)) groups.set(source.id, {source, skills: []});
        groups.get(source.id).skills.push(skill);
    }
    const note = entry.category === 'summon'
        ? `<p>このユニット自身の攻撃${entry.id === 6 ? '・継承' : ''}のカットインは未実装です。以下は召喚主の演出です。</p>` : '';
    if (!groups.size) return '<p>このキャラクターのカットインは未実装です。</p>';
    return note + `<div class="ct-cut-list">${[...groups.values()].map(({source, skills}) => {
        const first = skills[0];
        const artwork = catalog.getCutIn(first.id)?.replace('<img ', '<img loading="lazy" decoding="async" ') ?? '';
        return `<article class="ct-cut-card"><div class="ct-cut-thumb" aria-hidden="true">${artwork}</div>
            <div><strong>${titleEsc(skills.length > 1 ? '共通カットイン' : first.name)}</strong>
            <p>${titleEsc(source.label)}</p>${skills.map(skill => `<p>${titleEsc(skill.name)} · ${titleEsc(encyclopediaCutInCondition(skill))}</p>
                ${encyclopediaCutInButton(skill)}`).join('')}</div></article>`;
    }).join('')}</div>`;
}

function encyclopediaCutInColor(skill) {
    if (skill.unitId === 1) return ['domain', 'dogBlack', 'dog'].includes(skill.kind) ? '#9364ff' : '#328dff';
    return {double: '#28baff', black: '#ff284e', line: '#ff3455', domain: '#ad65ff', swap: '#00e5ff'}[skill.kind] ?? '#00d9ff';
}

function renderEncyclopediaSummonList(catalog, entry) {
    return `<div class="ct-summon-list">${entry.summons.map(key => {
        const summon = catalog.getCharacter(key);
        if (!summon) return '';
        const {hp, atk, mag, spd, mov} = summon.stats;
        const stats = Object.entries({HP: hp, ATK: atk, MAG: mag, SPD: spd, MOV: mov})
            .filter(([, value]) => value != null).map(([label, value]) => `${label} ${value}`).join(' / ');
        return `<article class="ct-summon-choice" aria-label="${titleEsc(summon.name)}">
            <span class="ct-summon-image" aria-hidden="true">${catalog.getArtwork(key, 'sprite') ?? ''}</span>
            <strong>${titleEsc(summon.name)}</strong><p>${stats}</p>
            <p>${titleEsc(encyclopediaSummonConditions[key] ?? '')}</p>${encyclopediaSummonButton(summon)}
        </article>`;
    }).join('')}</div>`;
}

function renderEncyclopediaSummonFacts(catalog, entry, owner) {
    const skill = catalog.getSkill(entry.summonSkillId);
    const modified = entry.key === 'transfigured';
    const dog = entry.id === 6;
    const bird = entry.key === 'bird';
    const duration = modified ? catalog.getAbility('25')?.duration?.replace('T', 'ティック') : null;
    const fact = (label, value) => value ? `<div><dt>${label}</dt><dd>${titleEsc(value)}</dd></div>` : '';
    const cost = skill ? [
        skill.cost.ap != null ? `AP ${skill.cost.ap}` : '',
        skill.cost.ce != null ? `CE ${skill.cost.ce}` : '',
        skill.cost.blood > 0 ? `BL ${skill.cost.blood}` : ''
    ].filter(Boolean).join(' / ') : '';
    return `<section class="ct-summon-facts"><h4>召喚・消滅</h4><dl class="ct-ability-facts">
        ${fact('召喚技', skill?.name)}
        ${fact('召喚主の消費', cost)}
        ${fact('発動場所', skill?.range != null ? `召喚主から${skill.range}マス以内の空きマス。壁・木根には置けない。間の射線は不要。` : '')}
        ${fact('発動タイミング', '召喚主の手番中、必要資源と使用条件を満たして発動。')}
        ${fact('使用条件', encyclopediaSummonConditions[entry.key])}
        ${fact('同時召喚上限', modified ? '真人につき生存1体。' : '伏黒の所有する生存式神は合計2体。伏黒が自身の領域内にいる間は3体。領域を出ても既存の式神は残る。')}
        ${fact('再使用', skill?.cooldown?.ticks > 0 ? `発動から${skill.cooldown.ticks}ティックの再使用待ち。生存個体がいなければ、撃破・時間切れの後に再召喚できる。`
            : bird ? '死亡した鵺の記録が残るため、同じ伏黒からの再召喚は不可。'
            : entry.key === 'dog' ? '渾の登録は一戦につき一度。継承で渾になった個体も含み、撃破後も再登録は不可。'
            : '同じ形態は一度だけ登録できる。玉犬の死亡記録がある間、白・黒は新たに召喚できない。')}
        ${fact('消滅', modified ? `HPが0${duration ? `、召喚から${duration}経過` : ''}、または真人の撃破で消滅。任意解除はない。`
            : `HPが0になるか${owner.name}が撃破されると消滅。経過時間・召喚主との距離による消滅や任意解除はない。`)}
        ${dog ? fact('渾への継承', '伏黒と別の玉犬が生存し、死亡した玉犬がいて渾が未登録なら、生き残った玉犬がその場で渾に変化する。最大HP・ATK・DEF・RES・SPD・最大AP・最大RP・MOVは渾の値に切り替わる。HPは変化前の割合を新しい最大HPに掛けて切り捨て、最低1。現在AP・RPは新上限以下に収まり、位置・CT・所有者を引き継ぐ。') : ''}
    </dl><h4>行動・資源</h4><dl class="ct-ability-facts">
        ${fact('操作と行動順', '味方の駒としてプレイヤーが操作する。初期CTは0。通常キャラクターと同じく、ティックごとに速度に応じてCTが増え、100以上で手番候補になる。手番終了時は100と硬直分を差し引く。')}
        ${fact('AP・RP・CE', '召喚時はAP・RPが各上限、CEは表の初期値。各駒が個別に管理する。手番開始でAPを補充しRPを0にする。手番終了時の残APから上限までRPを得る。')}
        ${fact('勝敗判定', '召喚ユニットは勝敗判定の残存人数に数えない。')}
        ${!modified ? fact('領域内補正', '自身が召喚主の領域内にいる間、通常のダメージ計算で参照する基本威力が1.25倍。ステータス表は補正前。') : ''}
        ${bird ? fact('移動', '通常移動で壁を通り抜けられるが、壁には止まれない。森林・瓦礫の追加コストは受けず、木根は通過できない。') : ''}
        ${fact('反応・迎撃', dog ? '共通の防御・回避・反撃と、玉犬共通の離脱迎撃。詳細は「反応・迎撃」を参照。' : '共通の防御・回避・反撃を各条件に従って使用できる。固有迎撃はない。')}
    </dl>${encyclopediaCutInButton(skill)}</section>`;
}

function renderEncyclopediaSkills(catalog, entry) {
    const escape = titleEsc;
    const summonBySkill = new Map((entry.summons ?? []).flatMap(key => {
        const summon = catalog.getCharacter(key);
        return summon?.summonSkillId ? [[summon.summonSkillId, summon]] : [];
    }));
    const readable = value => escape(value).replace(/T(\d+)/g, '$1ティック').replace(/(\d+)T/g, '$1ティック');
    const fact = (label, value) => value == null || value === '' ? '' : `<div><dt>${label}</dt><dd>${readable(value)}</dd></div>`;
    const value = n => n == null ? '未確認' : n;
    const renderCard = (skill, owner) => {
        const view = encyclopediaSkillView(skill);
        const {kind, damage, voiceCost, attack} = view;
        const {target, shape, conditions = [], exceptions = [], effect} = skill.rules ?? {};
        const range = shape === 'single' ? target === 'twoUnits' ? '順に指定した2体。' : '指定した1体。'
            : shape === 'destination' ? '空きマス1か所。'
            : shape === 'self' ? '自分1体。'
            : shape === 'cross' ? '指定地点と上下左右1マス。'
            : shape === 'square' ? kind === 'domain' ? '発動地点を中心とする5×5。' : '指定地点を中心とする3×3。'
            : shape === 'diamond' ? `自分を中心にマンハッタン距離${skill.range}以内。自身を除く。`
            : shape === 'line' ? kind === 'voicePush' ? `指定方向に長さ${skill.range}、幅3。` : `上下左右へ最大${skill.range}マス。壁・木根・盤外で停止。`
            : shape === 'fan' ? `指定方向に最大${skill.range}マス。距離÷2の切り捨てが半幅。` : null;
        const hits = target === 'twoUnits' ? '陣営を問わない。'
            : target === 'self' && !attack && kind !== 'domain' ? '自分だけ。'
            : kind === 'flowerField' ? '発動時に範囲内にいる敵のみ。'
            : attack && shape === 'single' ? '敵・味方を指定可能。自分は対象外。'
            : attack ? `範囲内の敵・味方。 ${['blast', 'rubble', 'eruption'].includes(kind) ? '術者自身も対象になり得る。' : '術者自身は除く。'}` : null;
        const stats = skill.classification === 'magic' ? '術者のMAGと対象のRES' : '術者のATKと対象のDEF';
        const damageRule = damage ? `${stats}を参照。補正後の威力側×倍率から防御側を引き、対象が森林にいる場合はさらに3を引く。切り捨てて最低1。ガード・真人の軽減・状態効果で最終値は変わる。`
            : attack ? '技自体の直接ダメージは0。' : null;
        const reaction = !attack ? null : kind === 'resonance'
            ? 'ガード可能。回避不可。反撃は隣接などの成立条件を満たす場合のみ。'
            : '防御・回避・反撃は対象と状況ごとの条件で判定。攻撃者は自分の範囲技に反応できない。';
        const guardEffect = ['mark', 'pull', 'pushmagic', 'push', 'rubble', 'bind', 'bleed', 'line'].includes(kind)
            ? '付随効果はガード時にも適用。'
            : ['soulTouch', 'flameLine', 'eruption', 'rootBind', 'curseSeed'].includes(kind) || (voiceCost !== null && kind !== 'voiceCrush')
                ? '該当する状態・強制移動効果はガードで防げる。' : null;
        const cooldown = skill.cooldown;
        const cooldownText = cooldown == null ? '未確認' : cooldown.ticks === 0 ? '個別設定なし'
            : `${cooldown.startsAt === 'resolution' ? '解決時' : '使用時'}から${cooldown.ticks}ティック。期限到達後、他の使用条件も満たせば再使用可。`;
        const ceNote = skill.cost.ce > 0 && [0, 2, 3].includes(skill.unitId)
            ? (skill.unitId === 3 ? '戦闘100ティック以降、または黒閃強化中は基礎CEを0.8倍して切り捨てる。重複しない。'
                : '黒閃強化中は基礎CEを0.8倍して切り捨てる。') : null;
        const voiceNote = voiceCost === null ? null
            : `喉の基礎消費${voiceCost}に、確定対象の2体目以降1体につき6を加算。反動でその合計÷5を切り上げたHPを失う。ガードした対象も数え、対象0体でも基礎分を消費。`;
        const woodNote = view.woodTarget
            ? '木根は標準の対象と別に指定可能。射線が必要でDEF・RES各10として計算し、反応と付随効果は発生しない。' : null;
        const note = Object.hasOwn(encyclopediaSkillNotes, kind) ? encyclopediaSkillNotes[kind] : null;
        const metric = (label, result) => `<div><dt>${label}</dt><dd>${escape(result)}</dd></div>`;
        return `<details class="ct-ability-card ct-skill-card" data-skill="${escape(skill.id)}">
            <summary>
                <span class="ct-ability-category">${escape(view.classification)}</span>
                <strong>${escape(skill.name)}</strong>
                <dl class="ct-skill-metrics">
                    ${metric('AP', value(skill.cost.ap))}
                    ${metric(ceNote ? '基礎CE' : 'CE', value(skill.cost.ce))}
                    ${skill.cost.blood ? metric('血液', skill.cost.blood) : ''}
                    ${voiceCost !== null ? metric('喉の基礎消費', voiceCost) : ''}
                    ${damage ? metric('基礎倍率', `×${skill.multiplier}`) : ''}
                    ${metric('指定射程', view.reach)}
                    ${metric('追加硬直', skill.recovery == null ? '未確認' : `+${skill.recovery}`)}
                    ${cooldown?.ticks ? metric('再使用', `${cooldown.ticks}ティック`) : ''}
                </dl>
            </summary>
            <dl class="ct-ability-facts">
                ${fact('使用者', owner)}
                ${fact('効果概要', effect ?? (damage ? '指定条件を満たす対象にダメージを与える。' : null))}
                ${fact('使用条件', skill.rules ? conditions.join('。') : '詳細未確認')}
                ${fact('呪力補正', ceNote)}
                ${fact('追加消費・反動', voiceNote)}
                ${fact('再使用', cooldownText)}
                ${fact('指定射程の補足', view.rangeNote)}
                ${fact('対象数・効果範囲', range)}
                ${fact('対象陣営', hits)}
                ${fact('射線', target === 'unit' && !['pull', 'pushmagic'].includes(kind)
                    ? '中間のユニット・壁・木根・進入不能マスで遮られる。' : null)}
                ${fact('ダメージ計算', damageRule)}
                ${fact('攻撃への反応', reaction)}
                ${fact('ガードと効果', guardEffect)}
                ${fact('地形・障害物', woodNote)}
                ${fact('制限・例外', exceptions.join('。'))}
                ${fact('対象再判定', attack ? (kind === 'resonance'
                    ? '最終対象が生存していれば当たる。攻撃解決時に印や距離の再確認をしない。'
                    : '反応の後に対象・範囲を再計算する。無効な指定には支払わないが、確定後に対象が外れてもAP・CEは返らない。') : null)}
                ${fact('特殊仕様', note)}
            </dl>
            ${encyclopediaRangeButton(skill.id)}
            ${encyclopediaCutInButton(skill)}
            ${summonBySkill.has(skill.id) ? encyclopediaSummonButton(summonBySkill.get(skill.id), true) : ''}
        </details>`;
    };
    const main = (entry.skills ?? []).map(id => catalog.getSkill(id)).filter(Boolean);
    const bySummonSkill = new Map();
    for (const key of entry.summons ?? []) {
        const summon = catalog.getCharacter(key);
        for (const id of summon?.skills ?? []) {
            if (!bySummonSkill.has(id)) bySummonSkill.set(id, []);
            bySummonSkill.get(id).push(summon.name);
        }
    }
    const summons = [...bySummonSkill].map(([id, owners]) => {
        const skill = catalog.getSkill(id);
        return skill ? renderCard(skill, owners.join('・')) : '';
    }).join('');
    return (main.length ? main.map(skill => renderCard(skill, entry.name)).join('') : '<p>掲載できる能動技はありません。</p>') +
        (summons ? `<section class="ct-summon-skills" aria-label="召喚ユニットの能動技"><h4>召喚ユニットの能動技</h4>${summons}</section>` : '');
}

const encyclopediaReactionNotes = {
    guard: {
        detail: '元の攻撃が命中する場合に、その攻撃のダメージを軽減する。ガード結果を切り捨てるので0になる場合がある。',
        order: '選択時に支払ってガードを登録し、攻撃の対象を再計算してからダメージに倍率を適用する。',
        extra: '呪言の一部の状態効果や、火傷・魂損傷・根の拘束・種子の付与はガードで防げる。旧来の拘束や出血、印、押し出し等にはガード後も適用するものがある。'
    },
    dodge: {range: '隣接する1マス', detail: '空いている上下左右のマスのうち、移動後の攻撃結果から自分が外れる地点を選ぶ。壁・木根・盤外には移動できない。',
        order: '移動して設置火山を判定し、RPとCTを差し引く。その後、元の攻撃の対象を新しい配置で再計算する。',
        extra: '拘束中・共鳴りに対しては不可。候補がなければ選べない。攻撃全体は中断せず、他の対象には攻撃が続く。' },
    counter: {range: '攻撃者から1マス', detail: 'ATK−相手のDEFを基準に最低1。通常攻撃とは計算が異なり、森林や通常技の威力補正を使わない。',
        order: '選択時にRP・CTを支払う。元の攻撃を解決した後、命中対象に残り、双方が生存かつ隣接しているときだけ反撃する。条件が外れても支払いは残る。',
        extra: '花畑による攻撃力低下、真人の肩代わり、虎杖が反撃成立時に得る集中は適用される。' },
    'reaction-swap': {range: '東堂から各6マス', detail: '東堂から6マス以内にいる、壁・木根上を除く異なる生存2体の位置を交換する。射線は不要で、自分・敵・味方・真希を選べる。',
        order: '1体目は仮選択。2体目の確定時に位置を交換してRP・CE・CTを差し引き、その後に元の攻撃の対象・射線を再判定する。',
        extra: '自陣営に攻撃対象がいれば、東堂自身が被弾対象でなくても使える。パスなら仮選択も解除。位置交換で設置火山の進入判定は行わない。' },
    shapeGuard: {detail: '防御倍率を適用して切り捨てる。その攻撃のガードとして扱う。',
        order: '選択時にRPとCEを払い、CTを差し引く。残りCEを基準に、ガード後のダメージに対して真人の肩代わりを判定する。',
        extra: '虎杖の攻撃や術式では肩代わりが発動しない場合でも、肉体硬化によるガード倍率は適用される。' },
    shapeDodge: {range: '隣接する1マス', detail: '共通回避と同じ退避先を使う。拘束中・共鳴りに対しては不可。',
        order: '有効な退避先を確定してRP・CE・CTを差し引き、移動して設置火山を判定する。元の攻撃は配置を再評価して続く。',
        extra: '元の攻撃全体を中断しない。他の対象には攻撃が続く。' },
    shapeCounter: {range: '攻撃者から1マス', multiplier: 1.4, detail: '通常の物理技のダメージ計算で反撃する。',
        order: '選択時に支払う。元の攻撃解決後、対象に残っていて双方が生存かつ隣接していれば反撃する。成立しなくても支払いは残る。' },
    flameGuard: {detail: '防御倍率を適用して切り捨てる。その攻撃のガードとして扱う。',
        order: '選択時に支払い、元の攻撃の最終対象に残っていればダメージ軽減を適用する。'},
    barkGuard: {detail: '防御倍率を適用して切り捨てる。その攻撃のガードとして扱う。',
        order: '選択時に支払い、元の攻撃の最終対象に残っていればダメージ軽減を適用する。'},
    'nanami-intercept': {range: '隣接圏を離脱', multiplier: 1.4, detail: '離れた後の移動者を物理攻撃する。相手のDEFを0.5倍して計算する。',
        extra: '離脱後の距離は1を超えてよい。射線確認はない。100ティック以降または黒閃強化中は基礎CE×0.8を切り捨てる。'},
    'dog-intercept': {range: '隣接圏を離脱', multiplier: 0.7, detail: '離れた後の移動者を物理攻撃する。',
        extra: '白・黒・渾で共通。離脱後の距離は1を超えてよい。射線確認はない。'},
    'todo-intercept': {range: '1マス以内へ接近', multiplier: 1, detail: '接近した移動者を物理攻撃する。射線確認はない。'},
    'bow-intercept': {range: '5マス以内へ進入', multiplier: 1.5, detail: '距離5の外から中へ入ったとき、移動先まで射線が通る場合に物理攻撃する。'},
    'nail-intercept': {range: '釘まで6／釘の周囲1マス', multiplier: 1.3,
        detail: '自分から6マス以内の釘について、敵がその釘の距離1の外から中へ入ると候補になる。射線は不要。',
        extra: '実行時は、移動先を十字範囲に含む射程内の自分の釘を、登録順で探し直す。その釘を消費して中心と上下左右1マスを攻撃し、味方も巻き込む。発動判定で使った釘とは異なる場合がある。'},
    'flame-intercept': {detail: '移動先まで射線が通る場合に術式攻撃し、生存対象へ火傷を付与する。',
        duration: '火傷15ティック。期限は既存値より短縮せず、5の倍数ティックに4ダメージ。'},
    'root-intercept': {detail: '移動先まで射線が通る場合に術式攻撃し、生存対象へ拘束を判定する。',
        duration: '拘束5ティック。根の拘束と20ティックの再付与制限を共有し、既存の拘束期限を短縮しない。',
        extra: '拘束はその場で発生するが、迎撃を受けた現在の移動経路を拘束だけで打ち切る処理はない。'}
};

function encyclopediaReactionView(catalog, entry) {
    const direct = entry.reactions ?? [];
    const summonIds = (entry.summons ?? []).flatMap(key => catalog.getCharacter(key)?.reactions ?? []);
    return [...new Set([...direct, ...summonIds])].flatMap(id => {
        const reaction = catalog.getReaction(id);
        const guide = Object.hasOwn(encyclopediaReactionNotes, id) ? encyclopediaReactionNotes[id] : null;
        if (!reaction || (!direct.includes(id) && reaction.category !== 'intercept')) return [];
        return [{
            ...reaction, guide,
            ownersLabel: reaction.owners?.map(key => catalog.getCharacter(key)?.name).filter(Boolean).join('・'),
            multiplier: reaction.category === 'intercept' ? reaction.factor ?? guide?.multiplier : guide?.multiplier,
            guardFactor: reaction.category === 'special' ? reaction.factor : null
        }];
    });
}

function renderEncyclopediaReactions(catalog, entry) {
    const escape = titleEsc;
    const display = value => escape(value).replace(/T(\d+)/g, '$1ティック').replace(/(\d+)T/g, '$1ティック');
    const row = (label, value) => value == null || value === '' ? '' : `<div><dt>${label}</dt><dd>${display(value)}</dd></div>`;
    const reactions = encyclopediaReactionView(catalog, entry);
    const renderCard = reaction => {
        const {guide, cost} = reaction;
        const intercept = reaction.category === 'intercept';
        const category = intercept ? '固有迎撃' : reaction.category === 'common' ? '共通リアクション' : '固有リアクション';
        const baseCE = reaction.id === 'nanami-intercept' ? '基礎CE' : 'CE';
        return `<details class="ct-ability-card ct-reaction-card${intercept ? ' ct-intercept-card' : ''}" data-reaction="${escape(reaction.id)}">
            <summary>
                <span class="ct-ability-category">${category} · 選択発動</span>
                <strong>${escape(reaction.name)}</strong>
                <span class="ct-ability-overview">${display(reaction.trigger)}</span>
                <dl class="ct-skill-metrics">
                    ${row('RP', cost.rp ?? '未確認')}${cost.ap ? row('AP', cost.ap) : ''}${cost.ce ? row(baseCE, cost.ce) : ''}
                    ${row('有効範囲', guide?.range ?? (reaction.range ? `${reaction.range}マス以内へ進入` : null))}
                    ${row('威力倍率', reaction.multiplier == null ? null : `×${reaction.multiplier}`)}
                    ${row('軽減後の倍率', reaction.guardFactor == null ? null : `×${reaction.guardFactor}`)}
                    ${row('CT減少', reaction.ctPenalty == null ? '未確認' : `−${reaction.ctPenalty}`)}
                    ${row('発動制限', reaction.limit)}
                </dl>
            </summary>
            <dl class="ct-ability-facts">
                ${row('使用者', reaction.ownersLabel)}
                ${row('効果', reaction.effect)}
                ${row('詳細', guide?.detail)}
                ${row('処理順', guide?.order ?? (intercept ? '移動先に着いた直後の候補から選ぶ。実行時に支払い、攻撃した後に残りの迎撃または移動へ進む。' : null))}
                ${row('継続効果', guide?.duration)}
                ${row('例外・連動', guide?.extra)}
            </dl>
            ${encyclopediaRangeButton(reaction.id, true)}
        </details>`;
    };
    const ordinary = reactions.filter(reaction => reaction.category !== 'intercept');
    const intercepts = reactions.filter(reaction => reaction.category === 'intercept');
    return `<section class="ct-reaction-section" aria-label="攻撃へのリアクション">
        <h4>攻撃へのリアクション</h4>
        <p>攻撃確定後、条件を満たすユニットに防御側から順に提示。選択またはパスは一人につき一攻撃一度。効果を解決する前に対象を再計算する。</p>
        ${ordinary.map(renderCard).join('')}
    </section><section class="ct-reaction-section" aria-label="移動への迎撃">
        <h4>移動への迎撃</h4>
        ${intercepts.length ? `<p>手番終了時の残APからRPを上限まで補充し、自分の手番開始時にRPを失う。敵が通常移動で一歩進むたびに判定。設置火山があれば先に解決する。</p>
        <p>迎撃候補があれば移動を一時停止。実行またはパスは一人につき一移動一度。パスでは支払わず、移動者が倒れれば残りの移動は中断する。</p>
        ${intercepts.map(renderCard).join('')}` : '<p>このキャラクターに登録された固有迎撃はありません。</p>'}
    </section>`;
}

const encyclopediaInterceptRanges = {
    'nanami-intercept': ['leave', 1], 'dog-intercept': ['leave', 1],
    'todo-intercept': ['enter', 1], 'bow-intercept': ['enter', 5, true],
    'nail-intercept': ['nail', 1], 'flame-intercept': ['enter', 1, true],
    'root-intercept': ['enter', 2, true]
};

function encyclopediaRangePlan(definition, reaction = false) {
    const kind = definition.kind ?? 'physical';
    if (reaction) {
        const rule = encyclopediaInterceptRanges[definition.id];
        if (rule) return {mode: 'example', kind: 'intercept', rule: [rule[0], definition.range ?? rule[1], rule[2]],
            note: '移動前の位置を固定した一歩の例。紫は発動条件を判定する区域、橙は選択した一歩の後に迎撃するマス。RP・CE・射線などの条件はカード本文を参照。'};
        if (['counter', 'shapeCounter'].includes(definition.id)) return {mode: 'fixed', kind: 'counter',
            note: '使用者と元の攻撃者が隣接する条件。被弾対象に残り、元の攻撃の解決後も双方が生存・隣接していれば反撃する。'};
        if (['dodge', 'shapeDodge'].includes(definition.id)) return {mode: 'example', kind: 'dodge',
            note: '隣接1マスだけに届く攻撃を受けた例。攻撃範囲から外れる空きマスを選ぶ。実戦では元の技の形、拘束や共鳴り、他ユニットで候補が変わる。'};
        if (definition.id === 'reaction-swap') return {mode: 'example', kind: 'swap', range: 6, reaction,
            note: '配置例の生存ユニットから異なる2体を選ぶ。反応版は真希も選べる。元の攻撃の対象は交換後に再計算される。'};
        return {mode: 'text', note: '独立した射程はない。元の攻撃の対象に選ばれた自分が、条件を満たしたときに選択する。'};
    }
    const {target, shape} = definition.rules ?? {};
    const plan = {kind, range: definition.range, target, shape};
    if (kind === 'resonance') return {mode: 'example', kind: 'resonance',
        note: '指定射程は定義上99マス。射線を問わず、盤内で有効な印がある生存ユニット1体を選ぶ。図では印の付いた候補だけを示す。'};
    if (target === 'self' && shape === 'self') return {mode: 'text', kind,
        note: '指定と効果はいずれも使用者自身のみ。距離0で、盤面に効果は広がらない。'};
    if (target === 'self') return {...plan, mode: 'fixed',
        note: kind === 'voiceStop' ? '指定先は自分。効果は自分を除く周囲3マス。味方も含み、壁で遮られない。'
            : '指定先は自分。発動地点を中心とする5×5の固定領域。実際の効果は陣営・所有者と位置によって決まる。'};
    if (['weapon', 'sweep', 'swap', 'blast', 'rubble', 'volcano'].includes(kind)) return {...plan, mode: 'example',
        note: ({
            weapon: '装備で対ユニットの指定射程が変わる。反応後は技定義の射程で再判定する。木根の直接指定は別の判定で、この図には含めない。',
            sweep: '薙刀装備時の図。使用者以外の射程内マスを指定できる。効果は指定先に関わらず使用者を除く距離2マス以内。味方も含み、射線は不要。',
            swap: '配置例の生存ユニットから異なる2体を選ぶ。能動版は真希を除外。交換後も元の位置に範囲効果は残らない。',
            blast: '例として自分の釘を配置。釘のマスを指定したとき、橙の十字が効果範囲。対象がいれば味方にも当たる。',
            rubble: '例として壁を配置。壁を指定すると周囲3×3を攻撃し、その範囲の壁を瓦礫に変える。',
            volcano: '空き地に設置する。橙は敵が設置マスに進入して噴火した場合の十字。設置しただけでは攻撃しない。'
        })[kind]};
    if (!target || !Number.isFinite(plan.range)) return {mode: 'text', note: '指定範囲を確認できるデータがありません。'};
    return {...plan, mode: 'interactive',
        note: target === 'unit' ? '赤は指定射程内の候補位置。実戦では生存する対象が必要で、技によって射線を確認する。'
            : '赤は指定の候補位置。実際の発動にはカード本文の資源・状態・配置条件が必要。'};
}

function encyclopediaRangeBoard(plan, state = {}) {
    if (plan.mode === 'text') return null;
    const {kind, target, shape, rule} = plan;
    const radius = kind === 'intercept' ? rule[1] + 2 : kind === 'resonance' ? 3 : Math.max(2, plan.range ?? 2) +
        (['cross', 'square'].includes(shape) || kind === 'volcano' ? 1 : 0);
    const size = radius * 2 + 1;
    const origin = {x: state.edge ? 0 : radius, y: state.edge ? 0 : radius};
    const offset = (x, y) => ({x: origin.x + x, y: origin.y + y});
    const key = p => `${p.x},${p.y}`;
    const within = p => p.x >= 0 && p.y >= 0 && p.x < size && p.y < size;
    const index = p => p.y * size + p.x;
    const cells = Array.from({length: size * size}, (_, i) => ({x: i % size, y: Math.floor(i / size)}));
    const here = p => dist(origin, p) === 0;
    const same = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y;
    const walls = kind === 'rubble' ? [offset(1, 0), offset(0, 2)] : state.wall ? [offset(1, 0)] : [];
    const blocked = new Set(walls.map(key));
    const pin = offset(2, 0);
    const actor = offset(1, 0);
    const marks = kind === 'resonance' ? [offset(2, 0), offset(1, 2)] : [];
    const pins = kind === 'blast' ? [origin, offset(2, 0), offset(0, 1)] : [];
    const exchange = [origin, offset(2, 0), offset(0, 2), offset(2, 2)];
    const maki = exchange[3];
    const look = (a, b) => {
        const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
        for (let j = 1; j < steps; j++) {
            const point = {x: Math.round(a.x + (b.x - a.x) * j / steps), y: Math.round(a.y + (b.y - a.y) * j / steps)};
            if (!within(point) || blocked.has(key(point))) return false;
        }
        return true;
    };
    const span = kind === 'weapon' && state.weapon && state.weapon !== 'naginata' && !state.review ? 1 : plan.range;
    const interceptCenter = rule?.[0] === 'nail' ? pin : origin;
    const stepFrom = rule ? {
        x: interceptCenter.x + rule[1] + (rule[0] === 'leave' ? 0 : 1), y: interceptCenter.y
    } : null;
    // The nail is offset two cells; use the other axis to keep both step endpoints on the example board.
    if (rule?.[0] === 'nail') { stepFrom.x = pin.x; stepFrom.y = pin.y + 2; }
    function canSelect(p) {
        const d = dist(origin, p);
        if (kind === 'resonance') return marks.some(mark => same(mark, p));
        if (kind === 'counter') return false;
        if (kind === 'dodge') return d === 1 && !blocked.has(key(p)) && !same(p, actor) && dist(actor, p) > 1;
        if (kind === 'intercept') {
            if (dist(stepFrom, p) !== 1 || here(p) || blocked.has(key(p))) return false;
            const before = dist(interceptCenter, stepFrom), after = dist(interceptCenter, p);
            const [direction, limit, needsSight] = rule;
            return (direction === 'leave' ? before === limit && after > limit : before > limit && after <= limit) &&
                (!needsSight || look(origin, p));
        }
        if (d > span) return false;
        if (kind === 'swap') return exchange.some(unit => same(unit, p)) && (plan.reaction || !same(maki, p));
        if (kind === 'rubble') return blocked.has(key(p));
        if (kind === 'blast') return pins.some(nail => same(nail, p));
        if (target === 'self') return here(p);
        if (target === 'direction') return d > 0 && (p.x === origin.x || p.y === origin.y);
        if (target === 'empty') return d > 0 && !blocked.has(key(p)) &&
            (!['volcano', 'rootWall'].includes(kind) || look(origin, p));
        if (['eruption', 'flowerField'].includes(kind)) return look(origin, p);
        if (kind === 'voiceCrush') return true;
        if (target === 'unit') return d > 0 && !blocked.has(key(p)) &&
            (['pull', 'pushmagic'].includes(kind) || look(origin, p));
        return d > 0;
    }
    const candidates = new Set(cells.filter(canSelect).map(index));
    const preferred = rule ? (rule[0] === 'nail' ? {x: pin.x, y: pin.y + 1} : offset(rule[1] + (rule[0] === 'leave' ? 1 : 0), 0))
        : target === 'self' ? origin : offset(2, 0);
    const requested = candidates.has(state.selected) ? cells[state.selected] : null;
    const previous = requested ?? (within(preferred) && candidates.has(index(preferred)) ? preferred : cells[[...candidates][0]]);
    const second = kind === 'swap' && candidates.has(state.second) && state.second !== index(previous) ? cells[state.second] : null;
    const forward = previous ? {x: Math.sign(previous.x - origin.x), y: Math.sign(previous.y - origin.y)} : null;
    const line = new Set();
    if (forward && ['line', 'flameLine', 'rootLine'].includes(kind)) {
        for (let j = 1; j <= plan.range; j++) {
            const cell = offset(forward.x * j, forward.y * j);
            if (!within(cell) || blocked.has(key(cell))) break;
            line.add(index(cell));
        }
    }
    const affects = p => {
        if (kind === 'counter') return dist(origin, p) === 1;
        if (!previous) return false;
        if (kind === 'swap') return !!second && (same(previous, p) || same(second, p));
        if (kind === 'intercept') return rule[0] === 'nail' ? dist(pin, p) <= 1 : same(previous, p);
        if (shape === 'cross' || kind === 'volcano') return dist(previous, p) <= 1;
        if (kind === 'domain') return inDomain(p, {...origin, until: 1}, 0);
        if (shape === 'square') return (kind !== 'voiceCrush' || !here(p)) &&
            Math.abs(p.x - previous.x) <= 1 && Math.abs(p.y - previous.y) <= 1;
        if (shape === 'diamond') return !here(p) && dist(origin, p) <= plan.range;
        if (['line', 'flameLine', 'rootLine'].includes(kind)) return line.has(index(p));
        if (shape === 'fan' || kind === 'voicePush') {
            const x = p.x - origin.x, y = p.y - origin.y;
            const depth = x * forward.x + y * forward.y;
            const side = Math.abs(x * forward.y - y * forward.x);
            return depth >= 1 && depth <= plan.range && side <= (kind === 'voicePush' ? 1 : Math.floor(depth / 2));
        }
        return same(previous, p);
    };
    return {
        size, selected: previous ? index(previous) : null, second: second ? index(second) : null,
        cells: cells.map(p => ({
            ...p, index: index(p), user: here(p), selectable: candidates.has(index(p)) && plan.mode !== 'fixed',
            candidate: candidates.has(index(p)) || kind === 'counter' && dist(origin, p) === 1,
            selected: same(p, previous) || same(p, second), effect: affects(p),
            support: kind === 'domain' && affects(p),
            zone: rule ? dist(interceptCenter, p) <= rule[1] : kind === 'dodge' && dist(actor, p) <= 1 && !same(actor, p),
            wall: blocked.has(key(p)), nail: pins.some(n => same(n, p)) || rule?.[0] === 'nail' && same(p, pin),
            step: same(p, stepFrom), unit: kind === 'swap' && exchange.some(u => same(u, p)),
            excluded: kind === 'swap' && !plan.reaction && same(p, maki),
            mark: marks.some(m => same(m, p)), attacker: kind === 'dodge' && same(p, actor)
        }))
    };
}

function encyclopediaRangeButton(id, reaction = false) {
    return `<button type="button" class="ct-range-open" data-range="${titleEsc(id)}" data-range-type="${reaction ? 'reaction' : 'skill'}">射程・範囲を見る</button>`;
}

function renderEncyclopediaRangeGrid(board) {
    return `<div class="ct-range-grid" style="--range-cols:${board.size}" aria-label="図鑑の範囲図">${board.cells.map(cell => {
        const {user, candidate, selected, effect, support, zone, wall, nail, step, unit, excluded, mark, attacker} = cell;
        const classes = ['ct-range-cell', user && 'user', candidate && 'candidate', selected && 'selected',
            effect && 'effect', support && 'support', zone && 'zone', wall && 'wall'].filter(Boolean).join(' ');
        const labels = [user && '使用者', candidate && '指定候補', selected && '選択中',
            effect && (support ? '補助・領域効果' : '効果範囲'), zone && '判定区域', wall && '壁',
            nail && '釘', step && '移動前の敵', unit && '交換候補', excluded && '真希・指定不可',
            mark && '印の付いた対象', attacker && '元の攻撃者'].filter(Boolean);
        const symbol = user ? '自' : step ? '前' : excluded ? '×' : attacker ? '攻' : wall ? '壁' : nail ? '釘'
            : mark ? '印' : unit ? '人' : selected ? '◎' : effect ? '●' : zone ? '┼' : candidate ? '・' : '';
        const label = `${cell.x + 1}, ${cell.y + 1} ${labels.join('、') || '範囲外'}`;
        return cell.selectable ? `<button type="button" class="${classes}" data-range-cell="${cell.index}"
            aria-label="${label}" aria-pressed="${selected}">${symbol}</button>`
            : `<span class="${classes}" title="${label}">${symbol}</span>`;
    }).join('')}</div>`;
}

function mountEncyclopediaList(host, renderLegacyDetails) {
    if (typeof getEncyclopediaData !== 'function') return false;
    const catalog = getEncyclopediaData();
    const entries = filterEncyclopediaRoster(catalog.entries);
    if (!entries.length) return false;
    const escape = titleEsc;
    const costs = [...new Set(entries.map(entry => entry.cost).filter(cost => cost != null))].sort((a, b) => a - b);
    const classifications = [...new Set(entries.map(encyclopediaClassification))];
    const classificationOptions = classifications.length > 1
        ? classifications.map(value => `<option value="${escape(value || 'unclassified')}">${escape(value || '分類情報なし')}</option>`).join('') : '';
    host.innerHTML = `
        <section class="ct-codex" aria-labelledby="ctCodexTitle">
            <style>${encyclopediaListCSS}${encyclopediaProfileCSS}</style>
            <header class="ct-codex-heading">
                <h2 id="ctCodexTitle">キャラクター図鑑</h2>
                <output class="ct-codex-count" aria-live="polite"></output>
            </header>
            <div class="ct-codex-layout">
                <section class="ct-codex-preview" aria-label="選択キャラクター"></section>
                <section class="ct-codex-roster" aria-label="編成キャラクター一覧">
                    <form class="ct-codex-controls" role="search">
                        <div class="ct-codex-search-row">
                            <label>名前で検索<input name="query" type="search" placeholder="キャラクター名" autocomplete="off"></label>
                            <button type="button" data-reset>条件解除</button>
                            <button type="button" data-direction disabled>昇順</button>
                        </div>
                        <label>並び順<select name="sort">
                            <option value="initial">初期順</option><option value="name">名前順</option>
                            <option value="cost">COST順</option><option value="hp">HP順</option>
                            <option value="atk">ATK順</option><option value="mag">MAG順</option><option value="spd">SPD順</option>
                        </select></label>
                        <label>COST<select name="cost"><option value="">すべて</option>${costs.map(cost => `<option value="${cost}">${cost}</option>`).join('')}</select></label>
                        ${classificationOptions ? `<label>分類<select name="classification"><option value="">すべて</option>${classificationOptions}</select></label>` : ''}
                    </form>
                    <div class="ct-codex-grid"></div>
                </section>
            </div>
            <section class="ct-profile" aria-labelledby="ctProfileTitle" hidden>
                <div class="ct-profile-toolbar">
                    <button type="button" data-close-details>‹ 一覧へ</button>
                    <h2 id="ctProfileTitle" tabindex="-1">キャラクター詳細</h2>
                </div>
                <div class="ct-profile-columns">
                    <section class="ct-profile-stats" aria-label="基本情報"></section>
                    <section class="ct-profile-art" aria-label="立ち絵とキャラクター切り替え">
                        <div class="ct-codex-portrait" aria-hidden="true"></div>
                        <strong aria-hidden="true"></strong>
                        <button type="button" data-summon-return hidden></button>
                        <div class="ct-profile-navigation">
                            <button type="button" data-profile-step="-1">‹ 前へ</button>
                            <output></output>
                            <button type="button" data-profile-step="1">次へ ›</button>
                        </div>
                    </section>
                    <section class="ct-profile-legacy" aria-labelledby="ctProfileLegacyTitle">
                        <h3 id="ctProfileLegacyTitle">キャラクター情報</h3>
                        <div class="ct-profile-info-modes" role="group" aria-label="表示する情報">
                            <button type="button" data-profile-info="abilities" aria-controls="ctProfileAbilities" aria-pressed="true">固有能力</button>
                            <button type="button" data-profile-info="skills" aria-controls="ctProfileSkills" aria-pressed="false">技・能力情報</button>
                            <button type="button" data-profile-info="reactions" aria-controls="ctProfileReactions" aria-pressed="false">反応・迎撃</button>
                            <button type="button" data-profile-info="summons" aria-controls="ctProfileSummons" aria-pressed="false" hidden>召喚ユニット</button>
                            <button type="button" data-profile-info="cutins" aria-controls="ctProfileCutIns" aria-pressed="false">カットイン</button>
                        </div>
                        <div id="ctProfileAbilities" class="ct-profile-abilities"></div>
                        <div id="ctProfileSkills" class="ct-profile-content" hidden></div>
                        <div id="ctProfileReactions" hidden></div>
                        <div id="ctProfileSummons" hidden></div>
                        <div id="ctProfileCutIns" hidden></div>
                    </section>
                </div>
            </section>
            <dialog class="ct-range-dialog" aria-labelledby="ctRangeTitle">
                <header class="ct-range-toolbar"><h3 id="ctRangeTitle"></h3><button type="button" data-range-close>閉じる</button></header>
                <div class="ct-range-body"></div>
            </dialog>
            <dialog class="ct-cut-dialog" aria-labelledby="ctCutTitle">
                <header class="ct-cut-toolbar"><h3 id="ctCutTitle"></h3><button type="button" data-cut-action="close">閉じる</button></header>
                <div class="ct-cut-visual">
                    <div class="ct-cut-picture"></div><div class="ct-cut-caption" aria-hidden="true"></div>
                </div>
                <div class="ct-cut-controls" role="group" aria-label="鑑賞操作">
                    <button type="button" data-cut-action="previous">‹ 前へ</button>
                    <button type="button" data-cut-action="play">再生 / 再再生</button>
                    <button type="button" data-cut-action="stop" disabled>停止</button>
                    <button type="button" data-cut-action="still" aria-pressed="true">静止画</button>
                    <button type="button" data-cut-action="large" aria-pressed="false">画面いっぱい</button>
                    <button type="button" data-cut-action="next">次へ ›</button>
                </div>
                <p class="ct-cut-note"></p><p class="ct-cut-status" role="status"></p>
            </dialog>
        </section>`;

    const root = host.querySelector('.ct-codex');
    const form = root.querySelector('form');
    const grid = root.querySelector('.ct-codex-grid');
    const preview = root.querySelector('.ct-codex-preview');
    const count = root.querySelector('.ct-codex-count');
    const direction = root.querySelector('[data-direction]');
    const listHeader = root.querySelector('.ct-codex-heading');
    const listLayout = root.querySelector('.ct-codex-layout');
    const detail = root.querySelector('.ct-profile');
    const profileStats = detail.querySelector('.ct-profile-stats');
    const profilePortrait = detail.querySelector('.ct-codex-portrait');
    const profileArtName = detail.querySelector('.ct-profile-art > strong');
    const profilePrevious = detail.querySelector('[data-profile-step="-1"]');
    const profileNext = detail.querySelector('[data-profile-step="1"]');
    const profilePosition = detail.querySelector('output');
    const profileContent = detail.querySelector('.ct-profile-content');
    const profileAbilities = detail.querySelector('.ct-profile-abilities');
    const profileReactions = detail.querySelector('#ctProfileReactions');
    const profileSummons = detail.querySelector('#ctProfileSummons');
    const profileCutIns = detail.querySelector('#ctProfileCutIns');
    const summonTab = detail.querySelector('[data-profile-info="summons"]');
    const summonBack = detail.querySelector('[data-summon-return]');
    const detailTitle = detail.querySelector('#ctProfileTitle');
    const detailBack = detail.querySelector('[data-close-details]');
    const infoPanel = profileContent.parentElement;
    const rangeDialog = root.querySelector('.ct-range-dialog');
    const rangeBody = rangeDialog.querySelector('.ct-range-body');
    const cutDialog = root.querySelector('.ct-cut-dialog');
    const cutVisual = cutDialog.querySelector('.ct-cut-visual');
    const cutPicture = cutDialog.querySelector('.ct-cut-picture');
    const cutStatus = cutDialog.querySelector('.ct-cut-status');
    const cutControls = Object.fromEntries([...cutDialog.querySelectorAll('[data-cut-action]')].map(button =>
        [button.dataset.cutAction, button]));
    const cards = new Map(entries.map(entry => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ct-codex-card';
        button.dataset.character = String(entry.key);
        button.setAttribute('aria-pressed', 'false');
        button.innerHTML = `<span class="ct-codex-card-art" aria-hidden="true">${catalog.getArtwork(entry.key, 'face') ?? ''}</span>
            <b>${escape(entry.name)}</b><small>COST ${entry.cost ?? '—'}</small>`;
        return [entry.key, button];
    }));
    let selected = null;
    let descending = false;
    let visibleKeys = [];
    let detailKey = null;
    let detailStats = [];
    let summonReturn = null;
    let listScroll = {grid: 0, page: 0};
    let rangePlan = null;
    let rangeState = {};
    let rangeReturn = null;
    let cutContext = null;

    function stopCutIn(status = '静止画を表示中') {
        cutVisual.classList.remove('is-playing');
        cutControls.stop.disabled = true;
        cutControls.still.setAttribute('aria-pressed', 'true');
        cutStatus.textContent = status;
    }

    function playCutIn() {
        if (!cutContext) return;
        stopCutIn();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            cutStatus.textContent = '端末の動き軽減設定に従って静止画を表示中';
            return;
        }
        // Flush the removed animation before a second play of the same picture.
        cutVisual.getBoundingClientRect();
        cutVisual.classList.add('is-playing');
        cutControls.stop.disabled = false;
        cutControls.still.setAttribute('aria-pressed', 'false');
        cutStatus.textContent = '再生中';
    }

    function showCutIn(index) {
        stopCutIn();
        cutContext.index = index;
        const skill = cutContext.skills[index];
        const owner = catalog.getCharacter(skill.unitId);
        cutDialog.querySelector('h3').textContent = `${owner.name} · ${skill.name}`;
        cutDialog.querySelector('.ct-cut-caption').textContent = skill.name;
        cutDialog.querySelector('.ct-cut-note').textContent =
            `${encyclopediaCutInCondition(skill)}｜カットイン部分のみ・無音。画像全体を表示します。`;
        cutVisual.style.setProperty('--cut-accent', encyclopediaCutInColor(skill));
        cutVisual.toggleAttribute('data-glow', skill.unitId === 0 || skill.unitId === 1);
        const artwork = catalog.getCutIn(skill.id);
        cutPicture.innerHTML = artwork ?? '<p>カットイン画像が見つかりません。</p>';
        const img = cutPicture.querySelector('img');
        if (img) img.alt = `${owner.name}のカットイン`;
        cutControls.previous.disabled = index === 0;
        cutControls.next.disabled = index === cutContext.skills.length - 1;
    }

    function openCutIn(button) {
        if (cutDialog.open || rangeDialog.open) return;
        const entry = catalog.getCharacter(detailKey);
        if (!entry) return;
        const skills = encyclopediaCutInSkills(catalog, entry);
        const index = skills.findIndex(skill => skill.id === button.dataset.cutIn);
        if (index < 0) return;
        cutContext = {skills, index, button, panel: infoPanel.scrollTop, page: window.scrollY};
        if (typeof cutDialog.showModal === 'function') cutDialog.showModal();
        else {
            cutDialog.classList.add('is-fallback');
            cutDialog.setAttribute('open', '');
        }
        showCutIn(index);
        cutControls.close.focus({preventScroll: true});
    }

    function closeCutIn() {
        if (!cutContext) return;
        const {button, panel, page} = cutContext;
        cutContext = null;
        stopCutIn();
        cutPicture.replaceChildren();
        cutDialog.classList.remove('is-large', 'is-fallback');
        cutControls.large.setAttribute('aria-pressed', 'false');
        if (cutDialog.open && typeof cutDialog.close === 'function') cutDialog.close();
        else cutDialog.removeAttribute('open');
        infoPanel.scrollTop = panel;
        window.scrollTo(0, page);
        button.focus({preventScroll: true});
    }

    function updateRangeGrid(focusIndex) {
        const board = encyclopediaRangeBoard(rangePlan, rangeState);
        const scroll = rangeBody.querySelector('.ct-range-scroll');
        scroll.innerHTML = renderEncyclopediaRangeGrid(board);
        const selected = board.cells[board.selected];
        const status = rangeBody.querySelector('[data-range-status]');
        status.textContent = rangePlan.kind === 'swap' && board.second == null ? '異なる2体を選ぶと交換対象を表示します。'
            : selected ? `選択位置 ${selected.x + 1}, ${selected.y + 1}` : '';
        if (focusIndex != null) scroll.querySelector(`[data-range-cell="${focusIndex}"]`)?.focus({preventScroll: true});
    }

    function openRange(button) {
        const isReaction = button.dataset.rangeType === 'reaction';
        const item = isReaction ? catalog.getReaction(button.dataset.range) : catalog.getSkill(button.dataset.range);
        if (!item || rangeDialog.open) return;
        rangeReturn = button;
        rangeState = {weapon: 'naginata'};
        rangePlan = encyclopediaRangePlan(item, isReaction);
        rangeDialog.querySelector('h3').textContent = `${item.name}の射程・範囲`;
        const diagram = rangePlan.mode !== 'text';
        rangeBody.innerHTML = `<p>${escape(rangePlan.note)}</p>${diagram ? `
            <p>図鑑用の配置例です。マスは左上を起点に、横・縦の順で数えます。</p>
            <div class="ct-range-controls">
                <label>使用者の位置<select data-range-setting="edge"><option value="">中央</option><option value="edge">盤面の左上端</option></select></label>
                ${!['rubble', 'resonance', 'swap', 'counter', 'dodge'].includes(rangePlan.kind) ? '<label>地形<select data-range-setting="wall"><option value="">障害物なし</option><option value="wall">右隣に壁</option></select></label>' : ''}
                ${rangePlan.kind === 'weapon' ? '<label>装備<select data-range-setting="weapon"><option value="naginata">薙刀</option><option value="cloud">游雲</option><option value="sword">刀</option></select></label><label>判定<select data-range-setting="review"><option value="">対象指定時</option><option value="review">反応後の再判定</option></select></label>' : ''}
            </div>
            <div class="ct-range-legend" aria-label="凡例">
                <span>自＝使用者</span><span>赤枠＝指定候補</span><span>白枠＝選択中</span><span>橙・●＝効果</span>
                ${['intercept', 'dodge'].includes(rangePlan.kind) ? '<span>紫・┼＝判定区域</span>' : ''}
                ${rangePlan.kind === 'domain' ? '<span>緑・●＝領域効果</span>' : ''}
                <span>灰＝範囲外</span><span>壁＝障害物</span>${rangePlan.kind === 'intercept' ? '<span>前＝移動前の敵</span>' : ''}
                ${['blast', 'intercept'].includes(rangePlan.kind) ? '<span>釘＝設置済みの釘</span>' : ''}
                ${rangePlan.kind === 'swap' ? '<span>人＝交換候補・×＝対象外</span>' : ''}
            </div><div class="ct-range-scroll"></div><p data-range-status aria-live="polite"></p>` : ''}`;
        if (diagram) updateRangeGrid();
        if (typeof rangeDialog.showModal === 'function') rangeDialog.showModal();
        else rangeDialog.setAttribute('open', '');
        rangeDialog.querySelector('[data-range-close]').focus({preventScroll: true});
    }

    function closeRange() {
        if (!rangeDialog.open) return;
        if (typeof rangeDialog.close === 'function') rangeDialog.close();
        else {
            rangeDialog.removeAttribute('open');
            clearRange();
        }
    }

    function clearRange() {
        if (rangeDialog.open) return;
        rangePlan = null;
        rangeState = {};
        rangeBody.replaceChildren();
        rangeReturn?.focus({preventScroll: true});
        rangeReturn = null;
    }

    function select(key) {
        if (key === selected && preview.firstElementChild) return;
        cards.get(selected)?.setAttribute('aria-pressed', 'false');
        selected = key;
        const entry = catalog.getCharacter(key);
        if (!entry) {
            preview.innerHTML = '<p class="ct-codex-empty">表示できるキャラクターがいません。</p>';
            return;
        }
        cards.get(key).setAttribute('aria-pressed', 'true');
        const classification = encyclopediaClassification(entry);
        preview.innerHTML = `
            <header class="ct-codex-preview-head"><div>
                <h3 class="ct-codex-name">${escape(entry.name)}</h3>${classification ? `<p>${escape(classification)}</p>` : ''}
            </div><span class="ct-codex-cost">COST ${entry.cost ?? '—'}</span></header>
            <div class="ct-codex-portrait" aria-hidden="true">${catalog.getArtwork(key, 'portrait') ?? ''}</div>
            <dl class="ct-codex-stats" aria-label="標準ステータス">${encyclopediaStatLabels.map(([id, label]) =>
                `<div class="ct-codex-stat"><dt><span>${id.toUpperCase()}</span>${label}</dt><dd data-stat="${id}">${entry.stats[id] ?? '—'}</dd></div>`
            ).join('')}</dl>
            <button type="button" data-details>詳細情報</button>`;
    }

    function update() {
        const {query, sort, cost, classification} = form.elements;
        const visible = filterEncyclopediaRoster(entries, {
            query: query.value, sort: sort.value, descending, cost: cost.value, classification: classification?.value ?? ''
        });
        visibleKeys = visible.map(entry => entry.key);
        direction.disabled = !Object.hasOwn(encyclopediaSortFields, sort.value);
        direction.textContent = descending && !direction.disabled ? '降順' : '昇順';
        grid.replaceChildren(...visible.map(entry => cards.get(entry.key)));
        count.textContent = `${visible.length} / ${entries.length} 人`;
        if (!visible.length) grid.innerHTML = '<p class="ct-codex-empty">該当するキャラクターがいません。</p>';
        select(visible.some(entry => entry.key === selected) ? selected : visible[0]?.key ?? null);
    }

    function showStatHelp(key) {
        const stat = detailStats.find(item => item.key === key);
        if (!stat) return;
        profileStats.querySelectorAll('[data-profile-stat]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.profileStat === key));
        });
        profileStats.querySelector('.ct-profile-help strong').textContent = `${stat.key.toUpperCase()} · ${stat.label}`;
        profileStats.querySelector('.ct-profile-help span').textContent = stat.explanation;
    }

    function renderProfile(key, artwork) {
        closeRange();
        closeCutIn();
        const entry = catalog.getCharacter(key);
        if (!entry) return;
        detailKey = key;
        const owner = entry.category === 'summon' ? catalog.getCharacter(entry.ownerId) : null;
        const keys = owner ? owner.summons : visibleKeys;
        detailTitle.textContent = owner ? '召喚ユニット詳細' : 'キャラクター詳細';
        summonBack.hidden = !owner;
        summonBack.textContent = owner ? `‹ ${owner.name}の詳細へ` : '';
        detailBack.hidden = !!owner;
        summonTab.hidden = !owner && !entry.summons.length;
        summonTab.textContent = owner ? '召喚・行動' : '召喚ユニット';
        detailStats = encyclopediaProfileStats(entry);
        const classification = encyclopediaClassification(entry);
        const resources = encyclopediaProfileResources(entry);
        profileStats.innerHTML = `
            <h3>${escape(entry.name)}</h3>
            ${owner ? `<p class="ct-profile-classification">召喚主 ${escape(owner.name)}</p>` : ''}
            ${classification ? `<p class="ct-profile-classification">${escape(classification)}</p>` : ''}
            <h4>${owner ? '召喚時の標準ステータス' : '標準ステータス'}</h4>
            <dl class="ct-profile-stat-list">${detailStats.map(stat => `
                <div class="ct-profile-stat-row">
                    <dt><button type="button" data-profile-stat="${stat.key}" aria-controls="ctProfileHelp" aria-pressed="false"><span>${stat.key.toUpperCase()}</span><span>${stat.label}</span></button></dt>
                    <dd data-profile-value="${stat.key}">${stat.value ?? '—'}</dd>
                </div>`).join('')}</dl>
            <div class="ct-profile-help" id="ctProfileHelp" aria-live="polite"><strong></strong><span></span></div>
            ${resources.length ? `<h4>固有リソース・初期状態</h4><dl class="ct-profile-resources">${resources.map(resource =>
                `<div><dt>${escape(resource.label)}</dt><dd>${escape(resource.value)}</dd></div>`).join('')}</dl>` : ''}`;
        showStatHelp('hp');
        if (artwork) profilePortrait.replaceChildren(artwork);
        else profilePortrait.innerHTML = catalog.getArtwork(key, owner ? 'sprite' : 'portrait') ?? '';
        profileArtName.textContent = entry.name;
        profileAbilities.innerHTML = renderEncyclopediaAbilities(catalog, entry);
        profileReactions.innerHTML = renderEncyclopediaReactions(catalog, entry);
        profileContent.innerHTML = renderEncyclopediaSkills(catalog, entry);
        if (!owner) {
            profileContent.insertAdjacentHTML('beforeend', '<details class="ct-skill-source"><summary>従来の技・能力情報</summary><div></div></details>');
            const legacy = profileContent.querySelector('.ct-skill-source > div');
            legacy.innerHTML = renderLegacyDetails(key, true);
            // A cached B-2 HTML entry may still supply the full legacy panel.
            const cachedDetails = legacy.querySelector('details');
            if (cachedDetails) {
                cachedDetails.open = true;
                cachedDetails.querySelector('.unit-art')?.remove();
                legacy.replaceChildren(cachedDetails);
            }
        }
        profileSummons.innerHTML = owner ? renderEncyclopediaSummonFacts(catalog, entry, owner)
            : entry.summons.length ? renderEncyclopediaSummonList(catalog, entry) : '';
        profileCutIns.replaceChildren();
        if (!profileCutIns.hidden) profileCutIns.innerHTML = renderEncyclopediaCutIns(catalog, entry);
        if (summonTab.hidden && summonTab.getAttribute('aria-pressed') === 'true') showProfileInfo('abilities');
        profileStats.scrollTop = 0;
        infoPanel.scrollTop = 0;
        profilePrevious.disabled = encyclopediaProfileNeighbor(keys, key, -1) === null;
        profileNext.disabled = encyclopediaProfileNeighbor(keys, key, 1) === null;
        profilePosition.textContent = `${keys.indexOf(key) + 1} / ${keys.length}`;
    }

    function openSummon(button) {
        const key = button.dataset.summonDetail;
        const owner = catalog.getCharacter(detailKey);
        if (!owner?.summons.includes(key)) return;
        summonReturn = {
            owner: detailKey, key,
            mode: detail.querySelector('[data-profile-info][aria-pressed="true"]').dataset.profileInfo,
            panel: infoPanel.scrollTop, stats: profileStats.scrollTop, page: window.scrollY,
            open: [...profileContent.querySelectorAll('details')].map(card => card.open)
        };
        renderProfile(key);
        showProfileInfo('summons');
        window.scrollTo(0, 0);
        detailTitle.focus({preventScroll: true});
    }

    function returnToSummoner() {
        if (!summonReturn) return;
        const {owner, key, mode, panel, stats, page, open} = summonReturn;
        summonReturn = null;
        renderProfile(owner);
        showProfileInfo(mode);
        profileContent.querySelectorAll('details').forEach((card, index) => { card.open = !!open[index]; });
        infoPanel.scrollTop = panel;
        profileStats.scrollTop = stats;
        window.scrollTo(0, page);
        const panelContent = mode === 'skills' ? profileContent : profileSummons;
        (panelContent.querySelector(`[data-summon-detail="${key}"]`) ?? detailTitle).focus({preventScroll: true});
    }

    function showProfileInfo(mode) {
        closeRange();
        closeCutIn();
        profileAbilities.hidden = mode !== 'abilities';
        profileContent.hidden = mode !== 'skills';
        profileReactions.hidden = mode !== 'reactions';
        profileSummons.hidden = mode !== 'summons';
        profileCutIns.hidden = mode !== 'cutins';
        if (profileCutIns.hidden) profileCutIns.replaceChildren();
        else if (!profileCutIns.firstChild) profileCutIns.innerHTML = renderEncyclopediaCutIns(catalog, catalog.getCharacter(detailKey));
        detail.querySelectorAll('[data-profile-info]').forEach(button =>
            button.setAttribute('aria-pressed', String(button.dataset.profileInfo === mode)));
        profileContent.parentElement.scrollTop = 0;
    }

    function openProfile() {
        if (selected === null) return;
        listScroll = {grid: grid.scrollTop, page: window.scrollY};
        const artwork = preview.querySelector('.ct-codex-portrait')?.firstElementChild;
        listHeader.hidden = listLayout.hidden = true;
        detail.hidden = false;
        renderProfile(selected, artwork);
        showProfileInfo('abilities');
        window.scrollTo(0, 0);
        root.querySelector('#ctProfileTitle').focus({preventScroll: true});
    }

    function closeProfile() {
        closeRange();
        closeCutIn();
        const artwork = detailKey === selected ? profilePortrait.firstElementChild : null;
        detail.hidden = true;
        listHeader.hidden = listLayout.hidden = false;
        const portrait = preview.querySelector('.ct-codex-portrait');
        if (artwork) portrait.replaceChildren(artwork);
        else portrait.innerHTML = catalog.getArtwork(selected, 'portrait') ?? '';
        profilePortrait.replaceChildren();
        profileContent.replaceChildren();
        profileAbilities.replaceChildren();
        profileReactions.replaceChildren();
        profileSummons.replaceChildren();
        profileCutIns.replaceChildren();
        summonReturn = null;
        detailKey = null;
        grid.scrollTop = listScroll.grid;
        window.scrollTo(0, listScroll.page);
        preview.querySelector('[data-details]')?.focus({preventScroll: true});
    }

    form.addEventListener('submit', event => event.preventDefault());
    form.elements.query.addEventListener('input', update);
    form.addEventListener('change', event => {
        if (event.target.tagName === 'SELECT') update();
    });
    rangeDialog.addEventListener('close', clearRange);
    cutDialog.addEventListener('cancel', event => {
        event.preventDefault();
        closeCutIn();
    });
    cutPicture.addEventListener('animationend', event => {
        if (event.target === cutPicture && event.animationName === 'ctArt' && cutContext) stopCutIn('再生終了');
    });
    rangeDialog.addEventListener('change', event => {
        const control = event.target;
        if (!rangePlan || !control.dataset.rangeSetting) return;
        rangeState[control.dataset.rangeSetting] = control.value;
        delete rangeState.selected;
        delete rangeState.second;
        updateRangeGrid();
    });
    root.addEventListener('keydown', event => {
        if (event.key === 'Escape' && cutDialog.open) {
            event.preventDefault();
            closeCutIn();
        } else if (event.key === 'Escape' && rangeDialog.open) {
            event.preventDefault();
            closeRange();
        } else if (event.key === 'Escape' && detailKey !== null) {
            event.preventDefault();
            if (summonReturn) returnToSummoner();
            else closeProfile();
        }
    });
    root.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button.hasAttribute('data-cut-in')) {
            openCutIn(button);
        } else if (cutContext && button.dataset.cutAction) {
            switch (button.dataset.cutAction) {
            case 'close': closeCutIn(); break;
            case 'play': playCutIn(); break;
            case 'stop': stopCutIn('停止しました'); break;
            case 'still': stopCutIn(); break;
            case 'large':
                button.setAttribute('aria-pressed', String(cutDialog.classList.toggle('is-large')));
                break;
            case 'previous': showCutIn(cutContext.index - 1); break;
            case 'next': showCutIn(cutContext.index + 1); break;
            }
        } else if (button.hasAttribute('data-range')) {
            openRange(button);
        } else if (button.hasAttribute('data-range-close')) {
            closeRange();
        } else if (rangePlan && button.hasAttribute('data-range-cell')) {
            const index = Number(button.dataset.rangeCell);
            if (rangePlan.kind === 'swap' && rangeState.selected != null && rangeState.second == null && rangeState.selected !== index) {
                rangeState.second = index;
            } else {
                rangeState.selected = index;
                delete rangeState.second;
            }
            updateRangeGrid(index);
        } else if (button.hasAttribute('data-character')) {
            select(Number(button.dataset.character));
        } else if (button.hasAttribute('data-reset')) {
            form.reset();
            descending = false;
            update();
            form.elements.query.focus();
        } else if (button === direction) {
            descending = !descending;
            update();
        } else if (button.hasAttribute('data-details')) {
            openProfile();
        } else if (button.hasAttribute('data-summon-detail')) {
            openSummon(button);
        } else if (button.hasAttribute('data-summon-return')) {
            returnToSummoner();
        } else if (button.hasAttribute('data-close-details')) {
            closeProfile();
        } else if (button.hasAttribute('data-profile-step')) {
            const keys = summonReturn ? catalog.getCharacter(summonReturn.owner).summons : visibleKeys;
            const key = encyclopediaProfileNeighbor(keys, detailKey, Number(button.dataset.profileStep));
            if (key !== null) renderProfile(key);
        } else if (button.hasAttribute('data-profile-stat')) {
            showStatHelp(button.dataset.profileStat);
        } else if (button.hasAttribute('data-profile-info')) {
            showProfileInfo(button.dataset.profileInfo);
        }
    });
    update();
    return true;
}
