"use strict";
function lever(p) {
    if (p.powerArm <= 0 || p.loadArm <= 0)
        throw new RangeError('I bracci devono essere positivi');
    const powerTorque = p.power * p.powerArm, loadTorque = p.load * p.loadArm, requiredPower = loadTorque / p.powerArm;
    return { powerTorque, loadTorque, net: powerTorque - loadTorque, requiredPower, gain: p.powerArm / p.loadArm, reaction: p.kind === 1 ? p.power + p.load : p.load - p.power, equilibriumReaction: p.kind === 1 ? requiredPower + p.load : p.load - requiredPower };
}
function pulley(p) {
    if (!Number.isInteger(p.segments) || p.segments < 1)
        throw new RangeError('Il numero dei tratti portanti deve essere intero e positivo');
    const weight = p.mass * p.g, requiredPull = weight / p.segments, ropeTravel = p.segments * p.lift, work = weight * p.lift;
    return { weight, requiredPull, tension: requiredPull, ropeTravel, work, gain: p.segments, net: p.segments * p.pull - weight };
}
function experiment(id, p, elapsed) {
    const g = p.g ?? 9.81;
    let duration = 10, phase = '', points = [], extent = [10, 10], metrics = [], meta = {};
    if (id === 'incontro') {
        duration = p.d / (p.va + p.vb);
        const t = Math.min(elapsed, duration), xa = p.va * t, xb = p.d - p.vb * t;
        points = [{ x: xa, y: 0, v: p.va, name: 'A' }, { x: xb, y: 0, v: -p.vb, name: 'B' }];
        extent = [p.d, 1];
        phase = t >= duration ? 'Incontro raggiunto' : 'Due moti in versi opposti';
        meta = { meet: duration, place: p.va * duration };
        metrics = [['Tempo di incontro', duration, 's'], ['Posizione di incontro', p.va * duration, 'm'], ['Distanza attuale', Math.max(0, xb - xa), 'm']];
    }
    else if (id === 'inseguimento') {
        const chase = p.va * p.delay / (p.vb - p.va);
        duration = p.delay + chase;
        const t = Math.min(elapsed, duration), xa = p.va * t, xb = p.vb * Math.max(0, t - p.delay);
        points = [{ x: xa, y: 0, v: p.va, name: 'A' }, { x: xb, y: 0, v: t < p.delay ? 0 : p.vb, name: 'B' }];
        extent = [Math.max(10, p.va * duration), 1];
        phase = t < p.delay ? 'B attende la partenza' : t >= duration ? 'B raggiunge A' : 'B recupera il vantaggio';
        meta = { chase, place: p.va * duration };
        metrics = [['Tempo dalla partenza di B', chase, 's'], ['Tempo totale da A', duration, 's'], ['Punto di sorpasso', p.va * duration, 'm']];
    }
    else if (id === 'navigazione') {
        const angle = p.angle * Math.PI / 180, vx = p.boat * Math.cos(angle) + p.current, vy = p.boat * Math.sin(angle);
        duration = p.width / vy;
        const t = Math.min(elapsed, duration);
        points = [{ x: vx * t, y: vy * t, v: Math.hypot(vx, vy), name: 'Barca' }];
        extent = [Math.max(10, Math.abs(vx * duration)), p.width];
        phase = 'Velocità della barca + corrente del fiume';
        meta = { vx, vy, drift: vx * duration, speed: Math.hypot(vx, vy), heading: Math.acos(-p.current / p.boat) * 180 / Math.PI };
        metrics = [['Velocità lungo corrente', vx, 'm/s'], ['Tempo di attraversamento', duration, 's'], ['Deriva sulla riva opposta', vx * duration, 'm']];
    }
    else if (id === 'frenata') {
        const v = p.kmh / 3.6, tb = v / p.decel, reaction = v * p.reaction, brake = v * v / (2 * p.decel);
        duration = p.reaction + tb;
        const t = Math.min(elapsed, duration), q = Math.max(0, t - p.reaction), x = t < p.reaction ? v * t : reaction + v * q - .5 * p.decel * q * q;
        points = [{ x, y: 0, v: Math.max(0, v - p.decel * q), name: 'Veicolo' }];
        extent = [reaction + brake, 1];
        phase = t < p.reaction ? 'Tempo di reazione' : t >= duration ? 'Veicolo fermo' : 'Frenata a decelerazione costante';
        meta = { reaction, brake, stop: reaction + brake, tb };
        metrics = [['Spazio di reazione', reaction, 'm'], ['Spazio di frenata', brake, 'm'], ['Spazio totale di arresto', reaction + brake, 'm']];
    }
    else if (id === 'caduta' || id === 'verticale') {
        const v0 = id === 'caduta' ? -p.vdown : p.vup;
        duration = (v0 + Math.sqrt(v0 * v0 + 2 * g * p.h)) / g;
        const t = Math.min(elapsed, duration), y = Math.max(0, p.h + v0 * t - .5 * g * t * t), v = v0 - g * t, max = p.h + Math.max(0, v0) ** 2 / (2 * g);
        points = [{ x: 0, y, v, name: 'Corpo' }];
        extent = [1, Math.max(1, max)];
        phase = t >= duration ? 'Arrivo al suolo' : v > 0 ? 'Salita' : Math.abs(v) < .1 ? 'Punto più alto' : 'Discesa';
        meta = { max, impact: Math.sqrt(v0 * v0 + 2 * g * p.h), apex: Math.max(0, v0 / g) };
        metrics = [['Tempo al suolo', duration, 's'], ['Quota massima', max, 'm'], ['Velocità verticale attuale', v, 'm/s']];
    }
    else if (id === 'viaggio') {
        const ta = p.vmax / p.acc, tb = p.vmax / p.brake, xa = p.vmax * p.vmax / (2 * p.acc), xc = p.vmax * p.cruise, total = xa + xc + p.vmax * p.vmax / (2 * p.brake);
        duration = ta + p.cruise + tb;
        const t = Math.min(elapsed, duration);
        let x = 0, v = 0;
        if (t < ta) {
            x = .5 * p.acc * t * t;
            v = p.acc * t;
            phase = 'Accelerazione';
        }
        else if (t < ta + p.cruise) {
            x = xa + p.vmax * (t - ta);
            v = p.vmax;
            phase = 'Velocità costante';
        }
        else {
            const q = t - ta - p.cruise;
            x = xa + xc + p.vmax * q - .5 * p.brake * q * q;
            v = Math.max(0, p.vmax - p.brake * q);
            phase = t >= duration ? 'Arrivo' : 'Decelerazione';
        }
        points = [{ x, y: 0, v, name: 'Treno' }];
        extent = [total, 1];
        meta = { ta, tb, total, average: total / duration };
        metrics = [['Distanza totale', total, 'm'], ['Durata del viaggio', duration, 's'], ['Velocità media', total / duration, 'm/s']];
    }
    else if (id === 'pozzo') {
        const fall = Math.sqrt(2 * p.h / g), sound = p.h / p.sound;
        duration = fall + sound;
        const t = Math.min(elapsed, duration), y = t < fall ? p.h - .5 * g * t * t : 0;
        points = [{ x: 0, y, v: t < fall ? -g * t : 0, name: 'Sasso' }];
        extent = [1, p.h];
        phase = t < fall ? 'Caduta del sasso' : t < duration ? 'Il suono risale' : 'Il suono raggiunge l’osservatore';
        meta = { fall, sound, echo: t < fall ? 0 : Math.min(p.h, p.sound * (t - fall)) };
        metrics = [['Tempo di caduta', fall, 's'], ['Tempo del suono', sound, 's'], ['Tempo fino al tonfo', duration, 's']];
    }
    else if (id === 'razzo') {
        const acceleration = p.thrust / p.mass - g, a = Math.max(0, acceleration), yb = .5 * a * p.burn * p.burn, vb = a * p.burn, coast = (vb + Math.sqrt(vb * vb + 2 * g * yb)) / g;
        duration = p.burn + coast;
        const t = Math.min(elapsed, duration), q = Math.max(0, t - p.burn), y = t <= p.burn ? .5 * a * t * t : Math.max(0, yb + vb * q - .5 * g * q * q), v = t <= p.burn ? a * t : vb - g * q;
        const max = yb + vb * vb / (2 * g);
        points = [{ x: 0, y, v, name: 'Razzo' }];
        extent = [1, Math.max(max, 20)];
        phase = acceleration <= 0 ? 'Spinta insufficiente al decollo' : t < p.burn ? 'Motore acceso' : t >= duration ? 'Ritorno alla piattaforma' : v > 0 ? 'Salita inerziale' : 'Discesa a motore spento';
        meta = { a: acceleration, max, weight: p.mass * g, thrust: t < p.burn ? p.thrust : 0, apex: p.burn + vb / g };
        metrics = [['Quota massima', max, 'm'], ['Accelerazione a motore acceso', acceleration, 'm/s²'], ['Quota attuale', y, 'm']];
    }
    else if (id === 'nave') {
        const mass = p.mass + p.cargo, capacity = p.rho * p.length * p.width * p.height, draft = mass / (p.rho * p.length * p.width), volume = Math.min(mass / p.rho, p.length * p.width * p.height), buoyancy = p.rho * g * volume;
        phase = mass >= capacity ? 'Bordo immerso: nessun equilibrio sicuro' : 'Equilibrio tra peso e spinta di Archimede';
        extent = [p.length, p.height];
        meta = { draft, capacity, buoyancy, weight: mass * g, freeboard: p.height - draft, maxCargo: capacity - p.mass };
        metrics = [['Pescaggio di equilibrio richiesto', draft, 'm'], ['Bordo libero teorico', p.height - draft, 'm'], ['Spinta di Archimede', buoyancy / 1000, 'kN']];
    }
    else if (id === 'leva-secondo' || id === 'leva-terzo') {
        const second = id === 'leva-secondo', powerArm = second ? p.arm + p.extra : p.arm, loadArm = second ? p.arm : p.arm + p.extra, r = lever({ kind: second ? 2 : 3, power: p.power, load: p.load * g, powerArm, loadArm });
        phase = Math.abs(r.net) < .5 ? 'Equilibrio dei momenti' : r.net > 0 ? 'Prevale il momento della potenza' : 'Prevale il momento della resistenza';
        meta = { ...r, powerArm, loadArm, power: p.power, load: p.load * g, kind: second ? 2 : 3 };
        extent = [Math.max(powerArm, loadArm), 1];
        metrics = [['Potenza necessaria all’equilibrio', r.requiredPower, 'N'], ['Vantaggio meccanico ideale', r.gain, ''], ['Momento risultante', r.net, 'N·m']];
    }
    else if (id === 'carrucola-fissa' || id === 'carrucola-mobile' || id === 'paranco') {
        const segments = id === 'carrucola-fissa' ? 1 : id === 'carrucola-mobile' ? 2 : p.segments, r = pulley({ mass: p.mass, segments, lift: p.lift, pull: p.pull, g });
        phase = Math.abs(r.net) < .5 ? 'Forza regolata per l’equilibrio' : r.net > 0 ? 'La forza applicata supera quella di equilibrio' : 'La forza applicata non basta all’equilibrio';
        meta = { ...r, segments, pull: p.pull, lift: p.lift };
        extent = [1, p.lift];
        metrics = [['Forza ideale richiesta', r.requiredPull, 'N'], ['Fune da tirare', r.ropeTravel, 'm'], ['Lavoro ideale per il sollevamento', r.work, 'J']];
    }
    else if (id === 'pressione') {
        const area = p.area / 10000, pressure = p.force / area;
        phase = 'Forza normale distribuita sulla superficie';
        extent = [p.area, p.force];
        meta = { pressure, area };
        metrics = [['Pressione', pressure, 'Pa'], ['Superficie di contatto', area, 'm²'], ['Pressione', pressure / 1000, 'kPa']];
    }
    else if (id === 'stevino') {
        const gauge = p.rho * g * p.depth, absolute = p.p0 * 1000 + gauge;
        phase = 'Pressione relativa e assoluta';
        extent = [1, Math.max(1, p.depth)];
        meta = { gauge, absolute };
        metrics = [['Pressione relativa', gauge / 1000, 'kPa'], ['Pressione assoluta', absolute / 1000, 'kPa'], ['Profondità', p.depth, 'm']];
    }
    else if (id === 'pascal') {
        const a1 = p.a1 / 10000, a2 = p.a2 / 10000, pressure = p.f1 / a1, f2 = pressure * a2, s2 = p.stroke * a1 / a2;
        phase = 'Pressione trasmessa nel fluido';
        meta = { pressure, f2, s2, ratio: a2 / a1, work: p.f1 * p.stroke / 100 };
        metrics = [['Forza sul pistone grande', f2, 'N'], ['Pressione aggiunta', pressure / 1000, 'kPa'], ['Corsa del pistone grande', s2, 'cm']];
    }
    else if (id === 'manometro') {
        const delta = p.rho * g * p.dh / 100, absolute = p.p0 * 1000 + delta;
        phase = 'Manometro aperto: il gas supera la pressione esterna';
        meta = { delta, absolute };
        extent = [1, p.dh];
        metrics = [['Differenza di pressione', delta / 1000, 'kPa'], ['Pressione del gas', absolute / 1000, 'kPa'], ['Dislivello', p.dh, 'cm']];
    }
    else
        throw new RangeError('Esperimento non riconosciuto: ' + id);
    return { duration, phase, points, extent, metrics, meta };
}
const Physics = (() => {
    const rad = (d) => d * Math.PI / 180;
    return {
        rad, experiment, lever, pulley,
        vector(p) { const ax = p.a * Math.cos(rad(p.alpha)), ay = p.a * Math.sin(rad(p.alpha)), bx = p.b * Math.cos(rad(p.beta)), by = p.b * Math.sin(rad(p.beta)); return { ax, ay, bx, by, x: ax + bx, y: ay + by, r: Math.hypot(ax + bx, ay + by), dot: ax * bx + ay * by, cross: ax * by - ay * bx }; },
        projectile(p, t) { const h = p.h ?? 0, vx = p.v * Math.cos(rad(p.angle)), vy = p.v * Math.sin(rad(p.angle)), flight = (vy + Math.sqrt(vy * vy + 2 * p.g * h)) / p.g; return { x: vx * t, y: h + vy * t - p.g * t * t / 2, flight, range: vx * flight, height: h + Math.max(0, vy) ** 2 / (2 * p.g) }; },
        motion(p, t) { return { x: p.v * t + p.a * t * t / 2, v: p.v + p.a * t, a: p.a }; },
        forces(p) { const limit = p.mu * p.m * 9.81; const f = Math.abs(p.f) <= limit ? 0 : p.f - Math.sign(p.f) * limit; return { friction: p.f - f, net: f, a: f / p.m }; },
        collision(p) { const { u, w, m, n, e } = p; const v1 = (m * u + n * w - n * e * (u - w)) / (m + n), v2 = (m * u + n * w + m * e * (u - w)) / (m + n); return { v1, v2, momentum: m * u + n * w, before: .5 * m * u * u + .5 * n * w * w, after: .5 * m * v1 * v1 + .5 * n * v2 * v2 }; },
        measurement(values) { if (values.length === 0)
            throw new RangeError('Serve almeno una misura'); const mean = values.reduce((a, b) => a + b, 0) / values.length; return { mean, error: (Math.max(...values) - Math.min(...values)) / 2 }; },
        rolling(p) { const a = 9.81 * Math.sin(rad(p.angle)) / (1 + p.k); return { a, v: Math.sqrt(2 * a * p.s), time: Math.sqrt(2 * p.s / a) }; }
    };
})();
if (typeof module !== 'undefined')
    module.exports = Physics;
const Science = (() => {
    const reactions = [
        { labels: ['CH₄', 'O₂', 'CO₂', 'H₂O'], atoms: [{ C: 1, H: 4 }, { O: 2 }, { C: 1, O: 2 }, { H: 2, O: 1 }], balance: [1, 2, 1, 2] },
        { labels: ['C₂H₆', 'O₂', 'CO₂', 'H₂O'], atoms: [{ C: 2, H: 6 }, { O: 2 }, { C: 1, O: 2 }, { H: 2, O: 1 }], balance: [2, 7, 4, 6] },
        { labels: ['Fe₂O₃', 'CO', 'Fe', 'CO₂'], atoms: [{ Fe: 2, O: 3 }, { C: 1, O: 1 }, { Fe: 1 }, { C: 1, O: 2 }], balance: [1, 3, 2, 3] },
        { labels: ['Al', 'HCl', 'AlCl₃', 'H₂'], atoms: [{ Al: 1 }, { H: 1, Cl: 1 }, { Al: 1, Cl: 3 }, { H: 2 }], balance: [2, 6, 2, 3] }
    ];
    const C = { g: 9.81, R: 8.314462618, G: 6.67430e-11, c: 299792458, h: 6.62607015e-34, e: 1.602176634e-19, NA: 6.02214076e23, eps: 8.8541878128e-12, mu: 1.25663706212e-6, me: 9.1093837139e-31, F: 96485.33212, sigma: 5.670374419e-8 };
    const rad = (a) => a * Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const weakH = (conc, ka) => { let lo = 1e-14, hi = 10; for (let i = 0; i < 120; i++) {
        const h = (lo + hi) / 2;
        const f = h - conc * ka / (ka + h) - 1e-14 / h;
        if (f > 0)
            hi = h;
        else
            lo = h;
    } return (lo + hi) / 2; };
    function acidPH(delta) { const r = Math.sqrt(delta * delta + 4e-14), h = delta >= 0 ? (delta + r) / 2 : 2e-14 / (r - delta); return -Math.log10(h); }
    function evaluate(id, p, t = 0) {
        const m = {}, out = [], put = (label, value, unit = '') => out.push([label, value, unit]);
        let duration = 10, phase = 'Modello ideale', curve;
        const g = 9.81, R = C.R;
        switch (id) {
            case 'strumenti': {
                const step = p.resolution, reading = Math.round((p.trueValue + p.bias) / step) * step;
                m.reading = reading;
                m.error = reading - p.trueValue;
                m.relative = Math.abs(m.error) / Math.max(.001, Math.abs(p.trueValue)) * 100;
                put('Lettura', Math.abs(reading) > p.capacity ? 'Fuori portata' : reading, 'cm');
                put('Sensibilità', step, 'cm');
                put('Scarto dal riferimento', m.error, 'cm');
                phase = 'Quantizzazione e scarto sistematico';
                break;
            }
            case 'proporzioni': {
                const y = p.kind === 1 ? p.k * p.x : p.kind === 2 ? p.k / p.x : p.k * p.x * p.x;
                m.y = y;
                m.ratio = p.kind === 2 ? p.x * y : y / (p.kind === 3 ? p.x * p.x : p.x);
                put('Valore di y', y, 'u');
                put('Costante k', p.k, '');
                put('Tipo di relazione', ['', 'Diretta', 'Inversa', 'Quadratica'][p.kind]);
                curve = Array.from({ length: 80 }, (_, i) => { const x = .25 + i * 9.75 / 79; return { x, y: p.kind === 1 ? p.k * x : p.kind === 2 ? p.k / x : p.k * x * x }; });
                break;
            }
            case 'equilibrio-funi': {
                const a = rad(p.leftAngle), b = rad(p.rightAngle), w = p.mass * g, t1 = w * Math.cos(b) / Math.sin(a + b), t2 = w * Math.cos(a) / Math.sin(a + b);
                Object.assign(m, { t1, t2, weight: w });
                put('Tensione sinistra', t1, 'N');
                put('Tensione destra', t2, 'N');
                put('Peso', w, 'N');
                break;
            }
            case 'temperatura': {
                Object.assign(m, { kelvin: p.temp + 273.15, fahrenheit: p.temp * 1.8 + 32, expansion: p.length * p.alpha * 1e-6 * (p.temp - 20) });
                put('Temperatura assoluta', m.kelvin, 'K');
                put('Scala Fahrenheit', m.fahrenheit, '°F');
                put('Dilatazione da 20 °C', m.expansion * 1000, 'mm');
                break;
            }
            case 'calorimetria': {
                const tf = (p.m1 * p.t1 + p.m2 * p.t2) / (p.m1 + p.m2), q = p.m1 * 4186 * (tf - p.t1);
                Object.assign(m, { tf, q, total: p.m1 + p.m2 });
                put('Temperatura di equilibrio', tf, '°C');
                put('Calore assorbito dal corpo 1', q, 'J');
                put('Calore assorbito dal corpo 2', -q, 'J');
                break;
            }
            case 'passaggi':
            case 'c-fasi': {
                const mass = p.mass, q = p.energy * 1000, q0 = mass * 2100 * 20, q1 = q0 + mass * 334000, q2 = q1 + mass * 4186 * 100, q3 = q2 + mass * 2256000;
                let temp = -20, phaseLabel = 'Ghiaccio';
                if (q < q0)
                    temp = -20 + q / (mass * 2100);
                else if (q < q1) {
                    temp = 0;
                    phaseLabel = 'Fusione';
                }
                else if (q < q2) {
                    temp = (q - q1) / (mass * 4186);
                    phaseLabel = 'Acqua liquida';
                }
                else if (q < q3) {
                    temp = 100;
                    phaseLabel = 'Ebollizione';
                }
                else {
                    temp = 100 + (q - q3) / (mass * 2010);
                    phaseLabel = 'Vapore';
                }
                Object.assign(m, { temp, q, latentFusion: mass * 334000, fraction: clamp((q - q0) / (mass * 334000), 0, 1) });
                put('Temperatura', temp, '°C');
                put('Fase', phaseLabel);
                put('Energia fornita', p.energy, 'kJ');
                phase = 'Acqua pura a circa 1 atm; partenza da ghiaccio a −20 °C';
                curve = [{ x: 0, y: -20 }, { x: q0 / 1000, y: 0 }, { x: q1 / 1000, y: 0 }, { x: q2 / 1000, y: 100 }, { x: q3 / 1000, y: 100 }];
                break;
            }
            case 'gas': {
                const v0 = p.volume / 1000, P0 = p.pressure * 1000, T0 = p.temp;
                let V = v0, T = T0, P = P0;
                if (p.kind === 1) {
                    V = v0 * p.factor;
                    P = P0 / p.factor;
                }
                else if (p.kind === 2) {
                    T = T0 * p.factor;
                    V = v0 * p.factor;
                }
                else {
                    T = T0 * p.factor;
                    P = P0 * p.factor;
                }
                Object.assign(m, { V, T, P, n: P0 * v0 / (R * T0) });
                put('Pressione', P / 1000, 'kPa');
                put('Volume', V * 1000, 'L');
                put('Temperatura', T, 'K');
                break;
            }
            case 'rifrazione': {
                const a = rad(p.angle), s = p.n1 / p.n2 * Math.sin(a), total = Math.abs(s) > 1, b = total ? 0 : Math.asin(s), critical = p.n1 > p.n2 ? Math.asin(p.n2 / p.n1) * 180 / Math.PI : 90;
                Object.assign(m, { angle: b * 180 / Math.PI, total: total ? 1 : 0, critical });
                put('Angolo rifratto', total ? 'Riflessione totale' : m.angle, '°');
                put('Velocità nel mezzo 2', C.c / p.n2, 'm/s');
                put('Angolo limite', p.n1 > p.n2 ? critical : 'Non presente', '°');
                break;
            }
            case 'lenti': {
                const f = (p.kind === 2 || p.kind === 4 ? -1 : 1) * p.focal, d = 1 / f - 1 / p.distance, infinite = Math.abs(d) < 1e-10, q = infinite ? 0 : 1 / d, mag = infinite ? 0 : -q / p.distance;
                Object.assign(m, { f, q, mag, infinite: infinite ? 1 : 0, imageHeight: mag * p.height });
                put('Distanza immagine', infinite ? 'All’infinito' : q, 'cm');
                put('Ingrandimento', infinite ? 'Non finito' : mag);
                put('Tipo immagine', infinite ? 'Raggi paralleli' : q > 0 ? 'Reale' : 'Virtuale');
                break;
            }
            case 'rotazione': {
                const I = p.k * p.mass * p.radius * p.radius, I2 = I * p.factor * p.factor, L = I * p.omega, w = p.kind === 1 ? p.omega + p.torque * t / I : L / I2;
                Object.assign(m, { I, I2, L, w, K: .5 * (p.kind === 1 ? I : I2) * w * w, alpha: p.torque / I });
                put('Momento d’inerzia', p.kind === 1 ? I : I2, 'kg·m²');
                put('Velocità angolare', w, 'rad/s');
                put('Momento angolare', p.kind === 1 ? I * w : L, 'kg·m²/s');
                duration = 8;
                break;
            }
            case 'impulso': {
                const J = .5 * p.peak * p.interval;
                Object.assign(m, { J, dv: J / p.mass });
                put('Impulso della forza', J, 'N·s');
                put('Variazione di velocità', J / p.mass, 'm/s');
                put('Forza media', p.peak / 2, 'N');
                curve = [{ x: 0, y: 0 }, { x: p.interval / 2, y: p.peak }, { x: p.interval, y: 0 }];
                duration = p.interval;
                break;
            }
            case 'urti-obliqui': {
                const a = rad(p.angle), v1 = p.speed * Math.cos(a), v2 = p.speed * Math.sin(a);
                Object.assign(m, { v1, v2, v1x: v1 * Math.cos(a), v1y: v1 * Math.sin(a), v2x: v2 * Math.sin(a), v2y: -v2 * Math.cos(a), K: .5 * p.mass * p.speed * p.speed });
                put('Velocità finale A', v1, 'm/s');
                put('Velocità finale B', v2, 'm/s');
                put('Energia cinetica totale', m.K, 'J');
                duration = 5;
                break;
            }
            case 'orbite': {
                const mu = C.G * p.mass * 1e24, a = p.axis * 1e6, e = p.ecc, T = 2 * Math.PI * Math.sqrt(a * a * a / mu);
                duration = T;
                let E = (t / T * 2 * Math.PI) % (2 * Math.PI);
                const mean = E;
                for (let i = 0; i < 12; i++)
                    E -= (E - e * Math.sin(E) - mean) / (1 - e * Math.cos(E));
                const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), r = a * (1 - e * Math.cos(E));
                Object.assign(m, { x, y, r, a, T, speed: Math.sqrt(mu * (2 / r - 1 / a)), peri: a * (1 - e), apo: a * (1 + e) });
                put('Periodo orbitale', T, 's');
                put('Distanza dal centro', r / 1e6, '10⁶ m');
                put('Velocità orbitale', m.speed, 'm/s');
                break;
            }
            case 'rotante': {
                const o = p.omega, a = o * t, X = p.radius + p.speed * t, x = X * Math.cos(a), y = -X * Math.sin(a), vx = p.speed * Math.cos(a) + o * y, vy = -p.speed * Math.sin(a) - o * x, cx = 2 * o * vy, cy = -2 * o * vx, fx = p.mass * o * o * x, fy = p.mass * o * o * y;
                Object.assign(m, { x, y, vx, vy, cx, cy, fx, fy, coriolis: p.mass * Math.hypot(cx, cy), centrifugal: Math.hypot(fx, fy) });
                put('Forza centrifuga apparente', m.centrifugal, 'N');
                put('Forza di Coriolis apparente', m.coriolis, 'N');
                put('Accelerazione nel riferimento', Math.hypot(cx + o * o * x, cy + o * o * y), 'm/s²');
                duration = 8;
                break;
            }
            case 'cinetica-gas': {
                const M = p.molar / 1000, vrms = Math.sqrt(3 * R * p.temp / M), pressure = p.moles * R * p.temp / (p.volume / 1000);
                Object.assign(m, { vrms, pressure, energy: 1.5 * p.moles * R * p.temp });
                put('Velocità quadratica media', vrms, 'm/s');
                put('Pressione', pressure / 1000, 'kPa');
                put('Energia interna monoatomica', m.energy, 'J');
                break;
            }
            case 'termodinamica': {
                const n = p.moles, T0 = p.temp, V0 = p.volume / 1000, f = p.factor, gamma = 5 / 3;
                let T = T0, V = V0, W = 0;
                if (p.kind === 1)
                    T = T0 * f;
                else if (p.kind === 2) {
                    T = T0 * f;
                    V = V0 * f;
                    W = n * R * (T - T0);
                }
                else if (p.kind === 3) {
                    V = V0 * f;
                    W = n * R * T0 * Math.log(f);
                }
                else {
                    V = V0 * f;
                    T = T0 * Math.pow(f, 1 - gamma);
                }
                const dU = 1.5 * n * R * (T - T0);
                if (p.kind === 4)
                    W = -dU;
                Object.assign(m, { T, V, P: n * R * T / V, W, dU, Q: dU + W, gamma });
                put('Calore assorbito Q', m.Q, 'J');
                put('Lavoro compiuto dal gas', W, 'J');
                put('Variazione di energia interna', dU, 'J');
                break;
            }
            case 'carnot': {
                const efficiency = 1 - p.cold / p.hot, W = p.heat * efficiency;
                Object.assign(m, { efficiency, W, coldHeat: p.heat - W });
                put('Rendimento limite', efficiency * 100, '%');
                put('Lavoro per ciclo', W, 'J');
                put('Calore ceduto', p.heat - W, 'J');
                break;
            }
            case 'onde': {
                Object.assign(m, { speed: p.frequency * p.wavelength, period: 1 / p.frequency, y: p.amplitude * Math.sin(2 * Math.PI * (p.probe / p.wavelength - p.frequency * t)) });
                put('Velocità di propagazione', m.speed, 'm/s');
                put('Periodo', m.period, 's');
                put('Spostamento al sensore', m.y, 'm');
                duration = 5 / p.frequency;
                break;
            }
            case 'doppler': {
                const f = p.frequency * (p.sound + p.observer) / (p.sound - p.source);
                Object.assign(m, { observed: f, front: (p.sound - p.source) / p.frequency, back: (p.sound + p.source) / p.frequency });
                put('Frequenza osservata', f, 'Hz');
                put('Lunghezza d’onda davanti', m.front, 'm');
                put('Lunghezza d’onda dietro', m.back, 'm');
                duration = 5;
                break;
            }
            case 'interferenza':
            case 'diffrazione': {
                const lambda = p.lambda * 1e-9, d = p.slit * 1e-3, L = p.distance, spacing = lambda * L / d, x = p.probe * 1e-3, arg = Math.PI * d * x / (lambda * L), intensity = id === 'interferenza' ? Math.cos(arg) ** 2 : Math.abs(arg) < 1e-10 ? 1 : (Math.sin(arg) / arg) ** 2;
                Object.assign(m, { spacing, intensity, lambda, d, L });
                put(id === 'interferenza' ? 'Interfrangia' : 'Primo minimo dal centro', spacing * 1000, 'mm');
                put('Intensità relativa al sensore', intensity, '');
                put('Lunghezza d’onda', p.lambda, 'nm');
                curve = Array.from({ length: 201 }, (_, i) => { const xx = (i - 100) * spacing / 20, aa = Math.PI * d * xx / (lambda * L); return { x: xx * 1000, y: id === 'interferenza' ? Math.cos(aa) ** 2 : Math.abs(aa) < 1e-10 ? 1 : (Math.sin(aa) / aa) ** 2 }; });
                break;
            }
            case 'coulomb': {
                const k = 1 / (4 * Math.PI * C.eps), q1 = p.q1 * 1e-6, q2 = p.q2 * 1e-6, a = p.distance / 2, x = p.x, y = p.y, r1 = Math.hypot(x + a, y), r2 = Math.hypot(x - a, y), Ex = k * (q1 * (x + a) / r1 ** 3 + q2 * (x - a) / r2 ** 3), Ey = k * (q1 * y / r1 ** 3 + q2 * y / r2 ** 3);
                Object.assign(m, { Ex, Ey, potential: k * (q1 / r1 + q2 / r2), force: k * q1 * q2 / p.distance ** 2 });
                put('Forza fra le cariche (segno)', m.force, 'N');
                put('Campo al sensore', Math.hypot(Ex, Ey), 'N/C');
                put('Potenziale al sensore', m.potential, 'V');
                break;
            }
            case 'condensatori': {
                const cap = C.eps * p.epsilon * p.area * 1e-4 / (p.gap * 1e-3);
                Object.assign(m, { cap, charge: cap * p.voltage, energy: .5 * cap * p.voltage ** 2, field: p.voltage / (p.gap * 1e-3) });
                put('Capacità', cap * 1e12, 'pF');
                put('Carica', m.charge, 'C');
                put('Energia immagazzinata', m.energy, 'J');
                break;
            }
            case 'circuiti': {
                const req = p.kind === 1 ? p.r1 + p.r2 + p.r3 : 1 / (1 / p.r1 + 1 / p.r2 + 1 / p.r3), I = p.voltage / req;
                Object.assign(m, { req, I, power: p.voltage * I, i1: p.kind === 1 ? I : p.voltage / p.r1, i2: p.kind === 1 ? I : p.voltage / p.r2, i3: p.kind === 1 ? I : p.voltage / p.r3 });
                put('Resistenza equivalente', req, 'Ω');
                put('Corrente totale', I, 'A');
                put('Potenza dissipata', m.power, 'W');
                break;
            }
            case 'rc': {
                const cap = p.capacitance * 1e-6, tau = p.resistance * cap, u = p.voltage * (p.kind === 1 ? 1 - Math.exp(-t / tau) : Math.exp(-t / tau)), I = (p.kind === 1 ? 1 : -1) * p.voltage / p.resistance * Math.exp(-t / tau);
                Object.assign(m, { tau, u, I, charge: cap * u, energy: .5 * cap * u * u });
                put('Tensione sul condensatore', u, 'V');
                put('Corrente con segno', I * 1000, 'mA');
                put('Costante di tempo', tau, 's');
                duration = 5 * tau;
                curve = Array.from({ length: 81 }, (_, i) => { const tt = duration * i / 80; return { x: tt, y: p.voltage * (p.kind === 1 ? 1 - Math.exp(-tt / tau) : Math.exp(-tt / tau)) }; });
                break;
            }
            case 'magnetismo': {
                const B = p.kind === 1 ? C.mu * p.current / (2 * Math.PI * p.radius) : C.mu * p.turns * p.current / p.length;
                Object.assign(m, { B, circulation: C.mu * p.current * (p.kind === 1 ? 1 : p.turns) });
                put('Campo magnetico', B * 1e6, 'µT');
                put('Corrente', p.current, 'A');
                put(p.kind === 1 ? 'Circuitazione attorno al filo' : 'Circuitazione concatenata con tutte le N spire', m.circulation, 'T·m');
                break;
            }
            case 'lorentz': {
                const charge = p.charge * C.e, mass = p.mass * C.me, B = p.field * 1e-3, v = p.speed * 1e5, vp = v * Math.sin(rad(p.angle)), vz = p.angle === 90 ? 0 : v * Math.cos(rad(p.angle)), omega = -charge * B / mass, r = charge === 0 ? 0 : mass * vp / (Math.abs(charge) * B), T = charge === 0 ? 0 : 2 * Math.PI / Math.abs(omega);
                Object.assign(m, { force: Math.abs(charge) * vp * B, r, omega, T, vp, vz, pitch: vz * T, x: charge === 0 ? vp * t : r * Math.cos(omega * t), y: charge === 0 ? 0 : r * Math.sin(omega * t), z: vz * t });
                put('Forza magnetica', m.force, 'N');
                put('Raggio dell’elica', charge === 0 ? 'Traiettoria rettilinea' : r, 'm');
                put('Passo dell’elica', charge === 0 ? '—' : m.pitch, 'm');
                duration = charge === 0 ? 1 : 3 * T;
                break;
            }
            case 'conduttore': {
                const F = p.field * p.current * p.length * (p.angle === 180 ? 0 : Math.sin(rad(p.angle)));
                Object.assign(m, { force: F });
                put('Forza sul conduttore', F, 'N');
                put('Campo magnetico', p.field, 'T');
                put('Corrente', p.current, 'A');
                break;
            }
            case 'induzione': {
                const w = 2 * Math.PI * p.frequency, flux = p.turns * p.area * p.field * Math.cos(w * t), emf = p.turns * p.area * p.field * w * Math.sin(w * t);
                Object.assign(m, { flux, emf, peak: p.turns * p.area * p.field * w });
                put('Flusso concatenato', flux, 'Wb');
                put('Forza elettromotrice', emf, 'V');
                put('Valore massimo della f.e.m.', m.peak, 'V');
                duration = 2 / p.frequency;
                break;
            }
            case 'induttanza': {
                const tau = p.inductance / p.resistance, I = p.voltage / p.resistance * (1 - Math.exp(-t / tau)), M = p.coupling * Math.sqrt(p.inductance * p.secondary);
                Object.assign(m, { tau, I, energy: .5 * p.inductance * I * I, M, mutualEMF: M * p.rate });
                put('Corrente nel circuito RL', I, 'A');
                put('Energia nell’induttore', m.energy, 'J');
                put('F.e.m. mutua in modulo', m.mutualEMF, 'V');
                duration = 5 * tau;
                break;
            }
            case 'trasformatore': {
                const v2 = p.v1 * p.n2 / p.n1, i2 = p.power / v2, i1 = p.power / p.v1;
                Object.assign(m, { v2, i1, i2, ratio: p.n2 / p.n1 });
                put('Tensione secondaria efficace', v2, 'V');
                put('Corrente secondaria efficace', i2, 'A');
                put('Corrente primaria efficace', i1, 'A');
                break;
            }
            case 'maxwell': {
                const frequency = 10 ** p.exponent, lambda = C.c / frequency, B = p.field / C.c, I = .5 * C.eps * C.c * p.field * p.field * (p.polarizer === 90 ? 0 : Math.cos(rad(p.polarizer)) ** 2);
                Object.assign(m, { frequency, lambda, B, intensity: I, photon: C.h * frequency / C.e });
                put('Lunghezza d’onda', lambda, 'm');
                put('Ampiezza magnetica', B, 'T');
                put('Intensità dopo il polarizzatore', I, 'W/m²');
                duration = 2 / frequency;
                break;
            }
            case 'relativita': {
                const gamma = 1 / Math.sqrt(1 - p.beta * p.beta);
                Object.assign(m, { gamma, time: p.properTime * gamma, length: p.length / gamma, energy: p.mass / 1000 * C.c * C.c, speed: p.beta * C.c });
                put('Fattore di Lorentz', gamma);
                put('Intervallo nel laboratorio', m.time, 'ns');
                put('Lunghezza nel laboratorio', m.length, 'm');
                break;
            }
            case 'corpo-nero': {
                const peak = .002897771955 / p.temp, power = C.sigma * p.area * p.temp ** 4;
                Object.assign(m, { peak, power });
                put('Lunghezza d’onda del massimo', peak * 1e9, 'nm');
                put('Potenza irradiata', power, 'W');
                put('Temperatura', p.temp, 'K');
                curve = Array.from({ length: 121 }, (_, i) => { const lambda = (100 + i * 40) * 1e-9, z = C.h * C.c / (lambda * 1.380649e-23 * p.temp), y = 2 * C.h * C.c * C.c / (lambda ** 5 * Math.expm1(z)); return { x: lambda * 1e9, y }; });
                break;
            }
            case 'fotoelettrico': {
                const frequency = p.frequency * 1e14, energy = C.h * frequency / C.e, K = Math.max(0, energy - p.workFunction), emission = energy >= p.workFunction;
                Object.assign(m, { energy, K, threshold: p.workFunction * C.e / C.h, current: emission ? p.rate * 1e12 * C.e : 0, emission: emission ? 1 : 0 });
                put('Energia del fotone', energy, 'eV');
                put('Energia cinetica massima', emission ? K : 'Nessuna emissione', 'eV');
                put('Corrente ideale di raccolta', m.current, 'A');
                break;
            }
            case 'dualismo': {
                const lambda = C.h / (C.me * p.speed * 1e5), spacing = lambda * p.distance / (p.slit * 1e-9);
                Object.assign(m, { lambda, spacing });
                put('Lunghezza d’onda di de Broglie', lambda * 1e12, 'pm');
                put('Interfrangia ideale', spacing * 1000, 'mm');
                put('Informazione sul percorso', p.whichPath === 1 ? 'Presente: niente interferenza' : 'Non misurata');
                break;
            }
            case 'bohr':
            case 'c-bohr': {
                const up = p.upper, low = p.lower, delta = 13.605693 * (1 / (low * low) - 1 / (up * up)), lambda = C.h * C.c / (delta * C.e);
                Object.assign(m, { delta, lambda, upperEnergy: -13.605693 / (up * up), lowerEnergy: -13.605693 / (low * low) });
                put('Energia del fotone emesso', delta, 'eV');
                put('Lunghezza d’onda', lambda * 1e9, 'nm');
                put('Energia del livello iniziale', m.upperEnergy, 'eV');
                break;
            }
            case 'nucleare': {
                const remaining = p.initial * 2 ** (-t / p.halfLife), energy = p.defect * 931.49410242;
                Object.assign(m, { remaining, energy, perNucleon: energy / p.nucleons, decayed: p.initial - remaining });
                put('Nuclei rimasti: valore medio', remaining);
                put('Energia dal difetto di massa', energy, 'MeV');
                put('Energia per nucleone', m.perNucleon, 'MeV');
                duration = 5 * p.halfLife;
                break;
            }
            default: return chemistry(id, p, t);
        }
        return { metrics: out, meta: m, duration, phase, curve };
    }
    function chemistry(id, p, t) {
        const m = {}, out = [], put = (label, value, unit = '') => out.push([label, value, unit]);
        let duration = 10, phase = 'Esperimento virtuale', curve;
        switch (id) {
            case 'c-materia': {
                const types = ['', 'Elemento puro', 'Composto puro', 'Miscuglio omogeneo', 'Miscuglio eterogeneo'];
                Object.assign(m, { classification: types[p.kind], species: p.kind < 3 ? 1 : 2, particles: p.particles });
                put('Sistema', types[p.kind]);
                put('Specie presenti', m.species);
                put('Particelle rappresentate', p.particles);
                break;
            }
            case 'c-separazione': {
                const expected = [0, 1, 2, 3, 4, 5][p.mixture], success = p.method === expected;
                Object.assign(m, { expected, success: success ? 1 : 0, recovered: success ? p.amount : 0 });
                put('Separazione richiesta', success ? 'Metodo adatto' : 'Metodo non adatto');
                put('Frazione bersaglio recuperata', success ? 100 : 0, '%');
                put('Campione iniziale', p.amount, 'g');
                duration = 6;
                break;
            }
            case 'c-leggi': {
                const ratio = 15.999 / 24.305, usedMg = Math.min(p.magnesium, p.oxygen / ratio), usedO = usedMg * ratio, product = usedMg + usedO;
                Object.assign(m, { product, leftMg: p.magnesium - usedMg, leftO: p.oxygen - usedO, ratio, total: p.magnesium + p.oxygen });
                put('MgO formato nel modello', product, 'g');
                put('Magnesio residuo', m.leftMg, 'g');
                put('Ossigeno residuo', m.leftO, 'g');
                break;
            }
            case 'c-dalton': {
                const carbon = 12.011, oxygen = p.oxide === 1 ? 15.999 : 31.998;
                Object.assign(m, { oxygen, ratio: oxygen / carbon, molar: carbon + oxygen });
                put('Composto', p.oxide === 1 ? 'CO' : 'CO₂');
                put('Ossigeno per 12,011 g di C', oxygen, 'g');
                put('Rapporto masse O/C', m.ratio);
                break;
            }
            case 'c-mole': {
                const weights = [0, 18.015, 58.44, 44.009, 180.156], M = weights[p.compound], n = p.mass / M;
                Object.assign(m, { M, n, N: n * C.NA });
                put('Quantità di sostanza', n, 'mol');
                put('Numero di entità', m.N);
                put('Massa molare', M, 'g/mol');
                break;
            }
            case 'c-soluzioni': {
                const n = p.mass / 58.44, conc = n / (p.volume / 1000);
                Object.assign(m, { n, concentration: conc, diluted: conc / p.factor, massPercent: 100 * p.mass / (p.mass + p.solvent) });
                put('Concentrazione molare', conc, 'mol/L');
                put('Dopo la diluizione', m.diluted, 'mol/L');
                put('Percentuale in massa', m.massPercent, '%');
                break;
            }
            case 'c-atomo': {
                Object.assign(m, { A: p.Z + p.neutrons, electrons: p.Z - p.charge });
                put('Numero di massa A', m.A);
                put('Elettroni', m.electrons);
                put('Carica dello ione', p.charge, 'e');
                break;
            }
            case 'c-periodica':
            case 'c-configurazioni': {
                Object.assign(m, { Z: p.Z });
                put('Numero atomico', p.Z);
                put('Elettroni nell’atomo neutro', p.Z);
                put('Dati', 'Scheda PubChem locale');
                break;
            }
            case 'c-legami': {
                const differences = [0, 2.23, .96, .0, 1.24, .0], types = ['', 'Ionico', 'Covalente polare', 'Covalente apolare', 'Covalente polare', 'Metallico'];
                Object.assign(m, { difference: differences[p.sample], bond: types[p.sample] });
                put('Legame rappresentato', m.bond);
                put('Differenza di elettronegatività indicativa', m.difference);
                put('Campione', ['', 'NaCl', 'HCl', 'H₂', 'H₂O', 'Cu'][p.sample]);
                break;
            }
            case 'c-acqua': {
                const mass = p.mass, ice = p.phase === 1, density = ice ? 917 : 998.2;
                Object.assign(m, { density, volume: mass / density, angle: 104.5 });
                put('Densità di riferimento', density, 'kg/m³');
                put('Volume del campione', mass / density * 1000, 'L');
                put('Angolo H–O–H', 104.5, '°');
                phase = ice ? 'Ghiaccio vicino a 0 °C' : 'Acqua a circa 20 °C';
                break;
            }
            case 'c-nomenclatura':
            case 'c-funzionali':
            case 'c-biomolecole':
            case 'c-isomeria': {
                put('Scheda selezionata', p.sample);
                put('Rappresentazione', 'Modello didattico');
                put('Attività', 'Classifica e confronta');
                break;
            }
            case 'c-orbitali': {
                const shells = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2], [4, 0], [4, 1], [4, 2], [4, 3]], a = shells[p.orbital - 1], n = a[0], l = a[1], mag = -l + (p.orientation - 1) % (2 * l + 1);
                Object.assign(m, { n, l, mag, spin: p.spin, capacity: 2 * (2 * l + 1), orbitals: 2 * l + 1 });
                put('Numero quantico n', n);
                put('Numero quantico l', l);
                put('Orientazione mₗ', mag);
                break;
            }
            case 'c-vsepr': {
                const angles = [0, 180, 120, 109.47, 107, 104.5, 90, 90], shapes = ['', 'Lineare', 'Trigonale planare', 'Tetraedrica', 'Piramidale trigonale', 'Angolare', 'Ottaedrica', 'Planare quadrata'];
                Object.assign(m, { angle: angles[p.sample], shape: shapes[p.sample] });
                put('Geometria molecolare', m.shape);
                put('Angolo caratteristico', m.angle, '°');
                put('Molecola', ['', 'CO₂', 'BF₃', 'CH₄', 'NH₃', 'H₂O', 'SF₆', 'XeF₄'][p.sample]);
                break;
            }
            case 'c-stechiometria': {
                const extent = Math.min(p.nitrogen, p.hydrogen / 3), theoretical = 2 * extent, actual = theoretical * p.yield / 100;
                Object.assign(m, { extent, theoretical, actual, remainingN: p.nitrogen - extent, remainingH: p.hydrogen - 3 * extent, limiting: p.nitrogen < p.hydrogen / 3 ? 'N₂' : p.nitrogen > p.hydrogen / 3 ? 'H₂' : 'Rapporto stechiometrico' });
                put('Reagente limitante', m.limiting);
                put('NH₃ teorica', theoretical, 'mol');
                put('NH₃ ottenuta', actual, 'mol');
                break;
            }
            case 'c-bilanciamento': {
                const reaction = reactions[p.reaction - 1], coeff = [p.a, p.b, p.c, p.d], elements = [...new Set(reaction.atoms.flatMap(x => Object.keys(x)))], rows = elements.map(el => ({ el, left: coeff[0] * (reaction.atoms[0][el] || 0) + coeff[1] * (reaction.atoms[1][el] || 0), right: coeff[2] * (reaction.atoms[2][el] || 0) + coeff[3] * (reaction.atoms[3][el] || 0) })), residual = rows.reduce((s, r) => s + Math.abs(r.left - r.right), 0), gcd = (a, b) => b ? gcd(b, a % b) : a, divisor = coeff.reduce(gcd);
                Object.assign(m, { residual, divisor, score: residual + Math.abs(divisor - 1), rows: JSON.stringify(rows), equation: `${p.a}${reaction.labels[0]} + ${p.b}${reaction.labels[1]} → ${p.c}${reaction.labels[2]} + ${p.d}${reaction.labels[3]}` });
                put('Conservazione degli atomi', residual === 0 ? 'Rispettata' : 'Da correggere');
                put('Scarto totale di atomi', residual);
                put('Coefficienti primitivi', divisor === 1 ? 'Sì' : 'Dividere per ' + divisor);
                break;
            }
            case 'c-termochimica': {
                const dg = p.enthalpy - p.temp * p.entropy / 1000;
                Object.assign(m, { dg, heat: p.moles * p.enthalpy, spontaneous: dg < 0 ? 'Spontanea nelle condizioni date' : dg === 0 ? 'Equilibrio' : 'Non spontanea nelle condizioni date' });
                put('Energia libera ΔG', dg, 'kJ/mol');
                put('Calore a pressione costante', m.heat, 'kJ');
                put('Direzione termodinamica', m.spontaneous);
                break;
            }
            case 'c-cinetica': {
                const k = p.kref * Math.exp(-p.activation * 1000 / C.R * (1 / p.temp - 1 / 298.15)), conc = p.initial * Math.exp(-k * t), half = Math.LN2 / k;
                Object.assign(m, { k, concentration: conc, half, rate: k * conc });
                put('Concentrazione del reagente', conc, 'mol/L');
                put('Costante cinetica a T', k, 's⁻¹');
                put('Tempo di dimezzamento', half, 's');
                duration = 5 / k;
                curve = Array.from({ length: 81 }, (_, i) => ({ x: duration * i / 80, y: p.initial * Math.exp(-k * duration * i / 80) }));
                break;
            }
            case 'c-equilibrio': {
                const K = p.Kref * Math.exp(-p.enthalpy * 1000 / C.R * (1 / p.temp - 1 / 298.15)), initialA = p.a + p.add, total = initialA + p.b, Aeq = total / (1 + K), Beq = total - Aeq, A = Aeq + (initialA - Aeq) * Math.exp(-t / 2);
                Object.assign(m, { K, Aeq, Beq, A, B: total - A, Q: (total - A) / A });
                put('[A] nel tempo', A, 'mol/L');
                put('[B] nel tempo', total - A, 'mol/L');
                put('Costante K(T)', K);
                duration = 12;
                break;
            }
            case 'c-ph': {
                const conc = 10 ** p.exponent, h = p.kind === 1 ? (conc + Math.sqrt(conc * conc + 4e-14)) / 2 : p.kind === 2 ? 1e-14 / ((conc + Math.sqrt(conc * conc + 4e-14)) / 2) : weakH(conc, 1.8e-5), ph = -Math.log10(h);
                Object.assign(m, { concentration: conc, h, oh: 1e-14 / h, ph, poh: 14 - ph });
                put('pH', ph);
                put('[H₃O⁺]', h, 'mol/L');
                put('[OH⁻]', m.oh, 'mol/L');
                break;
            }
            case 'c-tampone': {
                const A = p.base - p.add, HA = p.acid + p.add, ph = 4.76 + Math.log10(A / HA);
                Object.assign(m, { ph, A, HA, ratio: A / HA });
                put('pH del tampone', ph);
                put('Acetato dopo aggiunta', A, 'mol');
                put('Acido acetico dopo aggiunta', HA, 'mol');
                break;
            }
            case 'c-titolazione': {
                const acidMoles = p.acidC * p.acidV / 1000, baseMoles = p.baseC * p.added / 1000, volume = (p.acidV + p.added) / 1000, ph = acidPH((acidMoles - baseMoles) / volume), equivalence = acidMoles / p.baseC * 1000;
                Object.assign(m, { ph, equivalence, acidMoles, baseMoles });
                put('pH della miscela', ph);
                put('Volume al punto equivalente', equivalence, 'mL');
                put('Base aggiunta', baseMoles, 'mol');
                curve = Array.from({ length: 121 }, (_, i) => { const x = equivalence * 2 * i / 120; return { x, y: acidPH((acidMoles - p.baseC * x / 1000) / ((p.acidV + x) / 1000)) }; });
                break;
            }
            case 'c-redox':
            case 'c-pile': {
                const E0 = [0, 1.10, .78, 2.71][p.sample], E = E0 - C.R * p.temp / (2 * C.F) * Math.log(p.zinc / p.copper);
                Object.assign(m, { E, E0, Q: p.zinc / p.copper, dg: -2 * C.F * E / 1000 });
                put('Potenziale della pila', E, 'V');
                put('Energia libera per mole di reazione', m.dg, 'kJ/mol');
                put('Elettroni scambiati', 2);
                break;
            }
            case 'c-elettrolisi': {
                const charge = p.current * p.minutes * 60, mass = 63.546 * charge / (2 * C.F) * p.yield / 100;
                Object.assign(m, { charge, mass, moles: mass / 63.546 });
                put('Massa di rame depositata', mass, 'g');
                put('Carica trasferita', charge, 'C');
                put('Rendimento faradico', p.yield, '%');
                duration = p.minutes * 60;
                break;
            }
            case 'c-idrocarburi': {
                const n = p.kind === 4 ? 6 : p.carbons, H = p.kind === 1 ? 2 * n + 2 : p.kind === 2 ? 2 * n : p.kind === 3 ? 2 * n - 2 : 6, mass = 12.011 * n + 1.008 * H;
                Object.assign(m, { n, H, molar: mass, formula: `C${n}H${H}` });
                put('Formula molecolare', m.formula);
                put('Massa molare', mass, 'g/mol');
                put('Atomi di carbonio', n);
                break;
            }
            case 'c-carboidrati': {
                const water = p.units - 1, molar = p.units * 180.156 - water * 18.015;
                Object.assign(m, { water, molar, carbon: 6 * p.units });
                put('Legami glicosidici della catena', water);
                put('Acqua eliminata nella condensazione', water, 'mol per mol di catene');
                put('Massa molare ideale della catena', molar, 'g/mol');
                break;
            }
            case 'c-lipidi': {
                const acid = 12.011 * p.carbons + 1.008 * (2 * p.carbons - 2 * p.doubleBonds) + 2 * 15.999, molar = 92.094 + 3 * acid - 3 * 18.015;
                Object.assign(m, { acid, molar, water: 3 });
                put('Massa molare del triacilglicerolo', molar, 'g/mol');
                put('Acidi grassi legati al glicerolo', 3);
                put('Doppi legami totali nelle tre code', 3 * p.doubleBonds);
                break;
            }
            case 'c-proteine': {
                const monomer = p.kind === 1 ? 75.067 : 89.094, molar = p.units * monomer - (p.units - 1) * 18.015;
                Object.assign(m, { molar, bonds: p.units - 1, unfolded: 1 / (1 + Math.exp(-(p.temp - 60) / 5)) });
                put('Legami peptidici', p.units - 1);
                put('Massa molare della catena modello', molar, 'g/mol');
                put('Frazione denaturata nel modello', Number(m.unfolded) * 100, '%');
                break;
            }
            case 'c-nucleici': {
                const seq = p.sample === 1 ? 'ATGCCGTAATGC' : p.sample === 2 ? 'GGCCGCGATATC' : 'AUGCCGUAAUGC', gc = [...seq].filter(x => x === 'G' || x === 'C').length, comp = [...seq].map(x => ({ A: p.sample === 3 ? 'U' : 'T', T: 'A', U: 'A', G: 'C', C: 'G' }[x] || '')).join('');
                Object.assign(m, { seq, comp, gc, bonds: gc * 3 + (seq.length - gc) * 2 });
                put('Contenuto G+C', 100 * gc / seq.length, '%');
                put('Coppie nel tratto appaiato', seq.length);
                put('Legami a idrogeno nel modello appaiato', m.bonds);
                break;
            }
            case 'c-metabolismo': {
                const factor = p.glucose, ATP = p.stage === 1 ? 2 : p.stage === 2 ? 0 : p.stage === 3 ? 2 : p.shuttle === 1 ? 32 : 30, NADH = p.stage === 1 ? 2 : p.stage === 2 ? 2 : p.stage === 3 ? 6 : 10, FADH = p.stage === 3 || p.stage === 4 ? 2 : 0;
                Object.assign(m, { ATP: ATP * factor, NADH: NADH * factor, FADH: FADH * factor, CO2: (p.stage === 1 ? 0 : p.stage === 2 ? 2 : p.stage === 3 ? 4 : 6) * factor });
                put('ATP netto convenzionale', m.ATP, 'mol');
                put('NADH prodotti', m.NADH, 'mol');
                put('FADH₂ prodotti', m.FADH, 'mol');
                break;
            }
            default: throw new RangeError('Modello scientifico non riconosciuto: ' + id);
        }
        return { metrics: out, meta: m, duration, phase, curve };
    }
    return { C, evaluate, weakH, acidPH, clamp, rad, reactions };
})();
if (typeof module !== 'undefined')
    Object.assign(module.exports, { Science });
