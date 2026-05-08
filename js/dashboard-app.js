// ═════════════════════════════════════════════════════════
// Dashboard Application - Quantum Simulator Engine
// ═════════════════════════════════════════════════════════

// Check authentication on page load
function checkAuth() {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    const user = JSON.parse(currentUser);
    document.getElementById('userDisplayName').textContent = user.name.split(' ')[0];
}

// Handle logout
function handleLogout() {
    localStorage.clear();
    window.location.href = 'index.html';
    return false;
}

// Profile modal functions
function showProfileModal() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const users = JSON.parse(localStorage.getItem('users'));
    const fullUser = users.find(u => u.id === currentUser.id);
    
    document.getElementById('profileName').textContent = fullUser.name;
    document.getElementById('profileEmail').textContent = fullUser.email;
    const memberDate = new Date(fullUser.createdAt);
    document.getElementById('profileMemberSince').textContent = memberDate.toLocaleDateString();
    
    const modal = document.getElementById('profileModal');
    modal.classList.add('show');
}

function closeProfileModal() {
    const modal = document.getElementById('profileModal');
    modal.classList.remove('show');
}

window.onclick = function(event) {
    const modal = document.getElementById('profileModal');
    if (event.target === modal) {
        modal.classList.remove('show');
    }
}

// ═════════════════════════════════════════════════════════
// QUANTUM STATE ENGINE
// ═════════════════════════════════════════════════════════

const NUM_QUBITS = 2;
const DIM = 4;

// Complex number helpers
const c = (re, im=0) => ({re, im});
const cadd = (a,b) => c(a.re+b.re, a.im+b.im);
const cmul = (a,b) => c(a.re*b.re - a.im*b.im, a.re*b.im + a.im*b.re);
const cabs = a => Math.sqrt(a.re**2 + a.im**2);
const cabs2 = a => a.re**2 + a.im**2;
const cscale = (a,s) => c(a.re*s, a.im*s);
const cexp = theta => c(Math.cos(theta), Math.sin(theta));
const cneg = a => c(-a.re, -a.im);

let state = [c(1), c(0), c(0), c(0)];
let circuitGates = [];
let currentStep = 0;
let theta = Math.PI/2;
let phi = 0;
let theta2 = Math.PI/2;
let measureHistory = [];
let shots0 = 0, shots1 = 0;
let isPlaying = false;
let playInterval = null;
let stateHistory = [];
let currentAlgo = 'deutsch';

let blochRotX = 0.3, blochRotY = -0.5;
let blochDragging = false;
let lastMX = 0, lastMY = 0;

const GATES = {
    H:    [ c(1/Math.SQRT2), c(1/Math.SQRT2), c(1/Math.SQRT2), c(-1/Math.SQRT2) ],
    X:    [ c(0), c(1), c(1), c(0) ],
    Y:    [ c(0), c(0,-1), c(0,1), c(0) ],
    Z:    [ c(1), c(0), c(0), c(-1) ],
    S:    [ c(1), c(0), c(0), c(0,1) ],
    T:    [ c(1), c(0), c(0), cexp(Math.PI/4) ],
    I:    [ c(1), c(0), c(0), c(1) ],
};

function rxGate(t) {
    const ct = Math.cos(t/2), st = Math.sin(t/2);
    return [ c(ct), c(0,-st), c(0,-st), c(ct) ];
}
function ryGate(t) {
    const ct = Math.cos(t/2), st = Math.sin(t/2);
    return [ c(ct), c(-st), c(st), c(ct) ];
}
function rzGate(t) {
    return [ cexp(-t/2), c(0), c(0), cexp(t/2) ];
}

function applySingleQubit(stIn, mat, qIdx) {
    const r = [c(0),c(0),c(0),c(0)];
    for (let combo=0; combo<2; combo++) {
        const idx0 = qIdx===0 ? (0<<1)|combo : combo<<1|0;
        const idx1 = qIdx===0 ? (1<<1)|combo : combo<<1|1;
        const a = stIn[idx0], b = stIn[idx1];
        r[idx0] = cadd(cmul(mat[0], a), cmul(mat[1], b));
        r[idx1] = cadd(cmul(mat[2], a), cmul(mat[3], b));
    }
    return r;
}

function applyCNOT(stIn) {
    const r = [...stIn];
    r[2] = stIn[3];
    r[3] = stIn[2];
    return r;
}

function applyCZ(stIn) {
    const r = [...stIn];
    r[3] = cneg(stIn[3]);
    return r;
}

function applySWAP(stIn) {
    const r = [...stIn];
    r[1] = stIn[2];
    r[2] = stIn[1];
    return r;
}

function applyGate(gateName) {
    let newState;
    const gateData = { gate: gateName, qubit: 0, step: circuitGates.length };

    if (gateName === 'CNOT') {
        newState = applyCNOT(state);
        gateData.qubit = '0→1';
    } else if (gateName === 'CZ') {
        newState = applyCZ(state);
        gateData.qubit = '0→1';
    } else if (gateName === 'SWAP') {
        newState = applySWAP(state);
        gateData.qubit = '0,1';
    } else {
        let mat;
        if (gateName === 'Rx') mat = rxGate(theta);
        else if (gateName === 'Ry') mat = ryGate(theta);
        else if (gateName === 'Rz') mat = rzGate(theta);
        else mat = GATES[gateName];
        newState = applySingleQubit(state, mat, 0);
    }

    stateHistory.push([...state]);
    state = newState;
    circuitGates.push(gateData);

    updateAll();
    flashGateBtn(gateName);
    addToGateLog(gateName);
    updateMatrixPreview(gateName);
    renderCircuitWires();
}

function flashGateBtn(name) {
    document.querySelectorAll('.gate-btn').forEach(b => b.classList.remove('active'));
    setTimeout(() => document.querySelectorAll('.gate-btn').forEach(b => b.classList.remove('active')), 400);
}

function resetState() {
    state = [c(1), c(0), c(0), c(0)];
    circuitGates = [];
    stateHistory = [];
    currentStep = 0;
    measureHistory = [];
    shots0 = shots1 = 0;
    document.getElementById('gateLog').innerHTML = '';
    renderCircuitWires();
    updateAll();
}

function clearCircuit() {
    resetState();
}

function runCircuit() {
    updateAll();
}

function updateAll() {
    updateStateVector();
    updateAmpBars();
    updateBlochSphere();
    updateProbCanvas();
    updateInfoPills();
    updateEntangleIndicator();
    updateEvolutionCanvas();
    updateShotStats();
}

function updateInfoPills() {
    document.getElementById('gate-count').textContent = circuitGates.length;
    document.getElementById('circuit-depth').textContent = circuitGates.length;
}

function updateStateVector() {
    const labels = ['|00⟩','|01⟩','|10⟩','|11⟩'];
    let html = '';
    state.forEach((amp, i) => {
        const p = cabs2(amp);
        if (p > 0.0001) {
            const re = amp.re.toFixed(3), im = amp.im.toFixed(3);
            const sign = amp.im >= 0 ? '+' : '';
            html += `<span class="state-term"><span class="amp">(${re}${sign}${im}i)</span><span class="ket">${labels[i]}</span></span> `;
        }
    });
    document.getElementById('stateVectorDisplay').innerHTML =
        `<div class="state-display">${html || '<span style="color:var(--muted)">—</span>'}</div>`;
}

function updateAmpBars() {
    const labels = ['|00⟩','|01⟩','|10⟩','|11⟩'];
    const colors = ['var(--cyan)','var(--violet)','var(--teal)','var(--pink)'];
    let html = '';
    state.forEach((amp, i) => {
        const p = cabs2(amp) * 100;
        html += `
            <div class="amp-bar-row">
                <span class="amp-label">${labels[i]}</span>
                <div class="amp-bar-track">
                    <div class="amp-bar-fill" style="width:${p}%;background:${colors[i]};"></div>
                </div>
                <span class="amp-pct">${p.toFixed(1)}%</span>
            </div>`;
    });
    document.getElementById('ampBars').innerHTML = html;
}

function updateEntangleIndicator() {
    const p00 = cabs2(state[0]), p01 = cabs2(state[1]);
    const p10 = cabs2(state[2]), p11 = cabs2(state[3]);
    const isEntangled = Math.abs(p00*p11 - p01*p10) > 0.01;

    const el = document.getElementById('entangleIndicator');
    el.className = 'entangle-indicator ' + (isEntangled ? 'entangled' : 'not-entangled');
    document.getElementById('entangleText').textContent = isEntangled ? 'Entangled state!' : 'Product state';
}

function updateShotStats() {
    const total = shots0 + shots1;
    document.getElementById('shotCount').textContent = total;
    const p0 = total ? (shots0/total*100).toFixed(1) : 0;
    const p1 = total ? (shots1/total*100).toFixed(1) : 0;
    document.getElementById('shotStats').textContent = `|0⟩: ${p0}% |1⟩: ${p1}%`;
}

// ─── Bloch Sphere ─────────────────────────────────────────

const blochCanvas = document.getElementById('blochCanvas');
const bctx = blochCanvas.getContext('2d');
let blochAnimFrame = null;

blochCanvas.addEventListener('mousedown', e => {
    blochDragging = true;
    lastMX = e.clientX; lastMY = e.clientY;
});
window.addEventListener('mouseup', () => blochDragging = false);
window.addEventListener('mousemove', e => {
    if (!blochDragging) return;
    blochRotY += (e.clientX - lastMX) * 0.01;
    blochRotX += (e.clientY - lastMY) * 0.01;
    lastMX = e.clientX; lastMY = e.clientY;
    drawBloch();
});

function getBlochAngles() {
    const rho00 = cabs2(state[0]) + cabs2(state[1]);
    const rho11 = cabs2(state[2]) + cabs2(state[3]);
    const rho01 = { re: state[0].re*state[2].re + state[0].im*state[2].im + state[1].re*state[3].re + state[1].im*state[3].im,
                    im: state[0].re*state[2].im - state[0].im*state[2].re + state[1].re*state[3].im - state[1].im*state[3].re };
    const theta_b = 2 * Math.acos(Math.min(1, Math.sqrt(rho00)));
    const phi_b = Math.atan2(rho01.im, rho01.re);
    return { theta_b, phi_b };
}

function updateBlochSphere() {
    const { theta_b, phi_b } = getBlochAngles();
    document.getElementById('bloch-theta').textContent = theta_b.toFixed(3);
    document.getElementById('bloch-phi').textContent = phi_b.toFixed(3);
    document.getElementById('bloch-p0').textContent = (Math.cos(theta_b/2)**2).toFixed(3);
    document.getElementById('bloch-p1').textContent = (Math.sin(theta_b/2)**2).toFixed(3);
    drawBloch();
}

function project3D(x, y, z, rx, ry) {
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const x1 = x*cosY + z*sinY, z1 = -x*sinY + z*cosY;
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const y1 = y*cosX - z1*sinX, z2 = y*sinX + z1*cosX;
    return { sx: x1, sy: y1, depth: z2 };
}

function to2D(sx, sy, cx, cy, r) {
    return { x: cx + sx*r, y: cy - sy*r };
}

function drawBloch() {
    const W = blochCanvas.width, H = blochCanvas.height;
    const cx = W/2, cy = H/2, R = 190;
    bctx.clearRect(0,0,W,H);

    const grad = bctx.createRadialGradient(cx,cy,0,cx,cy,R*1.2);
    grad.addColorStop(0, 'rgba(0,229,255,0.04)');
    grad.addColorStop(0.6, 'rgba(176,110,255,0.03)');
    grad.addColorStop(1, 'transparent');
    bctx.fillStyle = grad;
    bctx.fillRect(0,0,W,H);

    const rx = blochRotX, ry = blochRotY;

    bctx.beginPath();
    bctx.arc(cx, cy, R, 0, Math.PI*2);
    bctx.strokeStyle = 'rgba(0,229,255,0.12)';
    bctx.lineWidth = 1;
    bctx.stroke();

    for (let lat = -60; lat <= 60; lat += 30) {
        const y3 = Math.sin(lat*Math.PI/180);
        const r3 = Math.cos(lat*Math.PI/180);
        bctx.beginPath();
        const steps = 60;
        for (let i=0; i<=steps; i++) {
            const ang = (i/steps)*Math.PI*2;
            const x3 = r3*Math.cos(ang), z3 = r3*Math.sin(ang);
            const p = project3D(x3,y3,z3,rx,ry);
            const pt = to2D(p.sx,p.sy,cx,cy,R);
            if (i===0) bctx.moveTo(pt.x,pt.y);
            else bctx.lineTo(pt.x,pt.y);
        }
        bctx.strokeStyle = 'rgba(0,229,255,0.07)';
        bctx.lineWidth = 0.5;
        bctx.stroke();
    }

    for (let lon = 0; lon < 180; lon += 30) {
        const rad = lon*Math.PI/180;
        bctx.beginPath();
        const steps = 60;
        for (let i=0; i<=steps; i++) {
            const lat2 = (i/steps)*Math.PI*2 - Math.PI;
            const x3 = Math.cos(lat2)*Math.cos(rad);
            const y3 = Math.sin(lat2);
            const z3 = Math.cos(lat2)*Math.sin(rad);
            const p = project3D(x3,y3,z3,rx,ry);
            const pt = to2D(p.sx,p.sy,cx,cy,R);
            if (i===0) bctx.moveTo(pt.x,pt.y);
            else bctx.lineTo(pt.x,pt.y);
        }
        bctx.strokeStyle = 'rgba(176,110,255,0.07)';
        bctx.lineWidth = 0.5;
        bctx.stroke();
    }

    const axes = [
        { dir: [1,0,0], neg: [-1,0,0], label: '+x', neg_label: '-x', col: 'rgba(0,229,255,0.6)' },
        { dir: [0,1,0], neg: [0,-1,0], label: '+z', neg_label: '-z', col: 'rgba(0,255,200,0.6)' },
        { dir: [0,0,1], neg: [0,0,-1], label: '+y', neg_label: '-y', col: 'rgba(176,110,255,0.6)' },
    ];

    axes.forEach(ax => {
        const p1 = project3D(...ax.dir, rx, ry);
        const p2 = project3D(...ax.neg, rx, ry);
        const a = to2D(p1.sx,p1.sy,cx,cy,R*1.05);
        const b = to2D(p2.sx,p2.sy,cx,cy,R*1.05);
        bctx.beginPath();
        bctx.moveTo(b.x,b.y); bctx.lineTo(a.x,a.y);
        bctx.strokeStyle = ax.col;
        bctx.lineWidth = 1;
        bctx.setLineDash([4,4]);
        bctx.stroke();
        bctx.setLineDash([]);
        bctx.fillStyle = ax.col;
        bctx.font = '11px Space Mono, monospace';
        bctx.fillText(ax.label, a.x+4, a.y+4);
        bctx.fillStyle = 'rgba(107,122,153,0.6)';
        bctx.fillText(ax.neg_label, b.x+4, b.y+4);
    });

    const top = project3D(0,1,0,rx,ry), bottom = project3D(0,-1,0,rx,ry);
    const tp = to2D(top.sx,top.sy,cx,cy,R);
    const bp = to2D(bottom.sx,bottom.sy,cx,cy,R);
    bctx.fillStyle = 'rgba(0,255,200,0.9)';
    bctx.font = 'bold 13px Space Mono, monospace';
    bctx.fillText('|0⟩', tp.x-12, tp.y-10);
    bctx.fillStyle = 'rgba(0,255,200,0.6)';
    bctx.fillText('|1⟩', bp.x-10, bp.y+18);

    const { theta_b, phi_b } = getBlochAngles();
    const sx_3 = Math.sin(theta_b)*Math.cos(phi_b);
    const sy_3 = Math.cos(theta_b);
    const sz_3 = Math.sin(theta_b)*Math.sin(phi_b);

    const sv = project3D(sx_3, sy_3, sz_3, rx, ry);
    const sp = to2D(sv.sx, sv.sy, cx, cy, R);

    if (stateHistory.length > 1) {
        bctx.beginPath();
        stateHistory.slice(-20).forEach((hs, i) => {
            const rho00h = cabs2(hs[0]) + cabs2(hs[1]);
            const th = 2 * Math.acos(Math.min(1, Math.sqrt(rho00h)));
            const rho01h = { re: hs[0].re*hs[2].re + hs[0].im*hs[2].im, im: hs[0].re*hs[2].im - hs[0].im*hs[2].re };
            const ph = Math.atan2(rho01h.im, rho01h.re);
            const hx = Math.sin(th)*Math.cos(ph);
            const hy = Math.cos(th);
            const hz = Math.sin(th)*Math.sin(ph);
            const hp = project3D(hx,hy,hz,rx,ry);
            const hpp = to2D(hp.sx,hp.sy,cx,cy,R);
            if (i===0) bctx.moveTo(hpp.x,hpp.y);
            else bctx.lineTo(hpp.x,hpp.y);
        });
        bctx.strokeStyle = 'rgba(0,229,255,0.25)';
        bctx.lineWidth = 1;
        bctx.stroke();
    }

    bctx.beginPath();
    bctx.moveTo(cx, cy);
    bctx.lineTo(sp.x, sp.y);
    const arrowGrad = bctx.createLinearGradient(cx,cy,sp.x,sp.y);
    arrowGrad.addColorStop(0, 'rgba(0,229,255,0.4)');
    arrowGrad.addColorStop(1, 'rgba(0,229,255,1)');
    bctx.strokeStyle = arrowGrad;
    bctx.lineWidth = 2.5;
    bctx.stroke();

    const angle = Math.atan2(sp.y-cy, sp.x-cx);
    bctx.beginPath();
    bctx.moveTo(sp.x, sp.y);
    bctx.lineTo(sp.x - 12*Math.cos(angle-0.4), sp.y - 12*Math.sin(angle-0.4));
    bctx.lineTo(sp.x - 12*Math.cos(angle+0.4), sp.y - 12*Math.sin(angle+0.4));
    bctx.closePath();
    bctx.fillStyle = 'var(--cyan)';
    bctx.fill();

    const glowG = bctx.createRadialGradient(sp.x,sp.y,0,sp.x,sp.y,18);
    glowG.addColorStop(0, 'rgba(0,229,255,0.6)');
    glowG.addColorStop(1, 'transparent');
    bctx.fillStyle = glowG;
    bctx.beginPath();
    bctx.arc(sp.x,sp.y,18,0,Math.PI*2);
    bctx.fill();

    bctx.beginPath();
    bctx.arc(cx,cy,4,0,Math.PI*2);
    bctx.fillStyle = 'rgba(255,255,255,0.4)';
    bctx.fill();
}

// ─── Probability Canvas ───────────────────────────────────

function updateProbCanvas() {
    const canvas = document.getElementById('probCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);

    const labels = ['|00⟩','|01⟩','|10⟩','|11⟩'];
    const colors = ['#00e5ff','#b06eff','#00ffc8','#ff4dd8'];
    const probs = state.map(cabs2);
    const barW = W/DIM * 0.55;
    const gap = W/DIM;

    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1.0].forEach(p => {
        const y = H - 30 - (H-50)*p;
        ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W-10, y); ctx.stroke();
        ctx.fillStyle = 'rgba(107,122,153,0.6)';
        ctx.font = '9px Space Mono';
        ctx.fillText((p*100).toFixed(0)+'%', 4, y+3);
    });

    probs.forEach((p, i) => {
        const x = gap*i + gap*0.22;
        const barH = (H-50)*p;
        const y = H-30 - barH;

        const g = ctx.createLinearGradient(x, y, x, H-30);
        g.addColorStop(0, colors[i]);
        g.addColorStop(1, colors[i]+'44');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, [3,3,0,0]);
        ctx.fill();

        ctx.shadowColor = colors[i];
        ctx.shadowBlur = 8;
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, [3,3,0,0]);
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = colors[i];
        ctx.font = '10px Space Mono';
        ctx.textAlign = 'center';
        ctx.fillText(labels[i], x + barW/2, H-12);
        ctx.fillStyle = '#e8f0fe';
        ctx.font = 'bold 9px Space Mono';
        ctx.fillText((p*100).toFixed(1)+'%', x+barW/2, Math.max(y-4, 10));
    });
    ctx.textAlign = 'left';
}

// ─── Evolution Canvas ────────────────────────────────────

function updateEvolutionCanvas() {
    const canvas = document.getElementById('evolutionCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);

    const history = [...stateHistory, state];
    if (history.length < 2) {
        ctx.fillStyle = 'rgba(107,122,153,0.4)';
        ctx.font = '12px Space Mono';
        ctx.textAlign = 'center';
        ctx.fillText('Apply gates to see state evolution…', W/2, H/2);
        return;
    }

    const colors = ['#00e5ff','#b06eff','#00ffc8','#ff4dd8'];
    const labels = ['|00⟩','|01⟩','|10⟩','|11⟩'];

    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let g=0; g<=4; g++) {
        const y = (g/4)*(H-30) + 10;
        ctx.beginPath(); ctx.moveTo(40,y); ctx.lineTo(W-10,y); ctx.stroke();
        ctx.fillStyle = 'rgba(107,122,153,0.5)';
        ctx.font = '8px Space Mono';
        ctx.fillText((100-(g*25))+'%', 2, y+3);
    }

    const N = history.length;
    const xStep = (W-60) / Math.max(N-1,1);

    colors.forEach((col, bi) => {
        ctx.beginPath();
        history.forEach((hs, t) => {
            const x = 40 + t * xStep;
            const p = cabs2(hs[bi]);
            const y = H - 25 - p * (H-45);
            if (t===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        });
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.shadowColor = col;
        ctx.shadowBlur = 4;
        ctx.stroke();
        ctx.shadowBlur = 0;

        history.forEach((hs, t) => {
            const x = 40 + t * xStep;
            const p = cabs2(hs[bi]);
            const y = H - 25 - p * (H-45);
            ctx.beginPath();
            ctx.arc(x,y,3,0,Math.PI*2);
            ctx.fillStyle = col;
            ctx.fill();
        });
    });

    circuitGates.forEach((g, i) => {
        const x = 40 + (i+1)*xStep;
        ctx.fillStyle = 'rgba(107,122,153,0.7)';
        ctx.font = '9px Space Mono';
        ctx.textAlign = 'center';
        ctx.fillText(g.gate, x, H-5);
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2,4]);
        ctx.beginPath(); ctx.moveTo(x,14); ctx.lineTo(x,H-20); ctx.stroke();
        ctx.setLineDash([]);
    });

    colors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(48+i*55, 12, 8, 8);
        ctx.fillStyle = 'rgba(232,240,254,0.6)';
        ctx.font = '9px Space Mono';
        ctx.textAlign = 'left';
        ctx.fillText(labels[i], 60+i*55, 20);
    });
}

function updateFidelityCanvas() {
    const canvas = document.getElementById('fidelityCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);
    const history = [...stateHistory, state];
    if (history.length < 2) return;
    ctx.beginPath();
    history.forEach((hs, t) => {
        const x = t/(history.length-1) * W;
        const f = cabs2(hs[0]);
        const y = H - f*H;
        if (t===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.strokeStyle = 'var(--teal)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'var(--teal)';
    ctx.shadowBlur = 6;
    ctx.stroke();
}

function measureState() {
    const probs = state.map(cabs2);
    const r = Math.random();
    let cumulative = 0;
    let outcome = 0;
    for (let i=0; i<DIM; i++) {
        cumulative += probs[i];
        if (r <= cumulative) { outcome = i; break; }
    }
    const labels = ['|00⟩','|01⟩','|10⟩','|11⟩'];
    const colors = ['var(--cyan)','var(--violet)','var(--teal)','var(--pink)'];

    const newState = [c(0),c(0),c(0),c(0)];
    newState[outcome] = c(1);
    stateHistory.push([...state]);
    state = newState;

    const el = document.getElementById('measureResult');
    el.textContent = labels[outcome];
    el.style.color = colors[outcome];
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');

    measureHistory.push(outcome);
    if (measureHistory.length > 30) measureHistory.shift();
    const hist = document.getElementById('measHistory');
    hist.innerHTML = measureHistory.map(o =>
        `<span class="meas-chip ${o===0 || o===1?'zero':'one'}">${labels[o]}</span>`
    ).join('');

    shots0 += (outcome < 2) ? 1 : 0;
    shots1 += (outcome >= 2) ? 1 : 0;

    updateAll();
}

function addToGateLog(name) {
    const log = document.getElementById('gateLog');
    const colors = { H:'var(--cyan)',X:'var(--cyan)',Y:'var(--cyan)',Z:'var(--cyan)',
        S:'var(--cyan)',T:'var(--cyan)',Rx:'var(--violet)',Ry:'var(--violet)',Rz:'var(--violet)',
        CNOT:'var(--teal)',CZ:'var(--teal)',SWAP:'var(--teal)' };
    const line = document.createElement('div');
    line.style.color = colors[name] || 'var(--white)';
    const idx = circuitGates.length;
    line.textContent = `${idx}. ${name} applied`;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
    updateStepDots();
}

function updateStepDots() {
    const container = document.getElementById('stepDots');
    const n = circuitGates.length;
    container.innerHTML = Array.from({length: Math.min(n,12)}, (_,i) =>
        `<div class="step-dot ${i<currentStep?'done':i===currentStep?'active':''}"></div>`
    ).join('');
    document.getElementById('stepLabel').textContent = `Step ${currentStep} / ${n}`;
}

const MATRIX_STRINGS = {
    H:    '[ 1/√2  1/√2 ]\n[ 1/√2 -1/√2 ]',
    X:    '[ 0  1 ]\n[ 1  0 ]',
    Y:    '[  0  -i ]\n[  i   0 ]',
    Z:    '[ 1   0 ]\n[ 0  -1 ]',
    S:    '[ 1  0 ]\n[ 0  i ]',
    T:    '[ 1    0      ]\n[ 0  e^(iπ/4) ]',
    Rx:   '[ cos(θ/2)   -i·sin(θ/2) ]\n[ -i·sin(θ/2)  cos(θ/2) ]',
    Ry:   '[ cos(θ/2)  -sin(θ/2) ]\n[ sin(θ/2)   cos(θ/2) ]',
    Rz:   '[ e^(-iθ/2)     0    ]\n[     0     e^(iθ/2) ]',
    CNOT: '[ 1 0 0 0 ]\n[ 0 1 0 0 ]\n[ 0 0 0 1 ]\n[ 0 0 1 0 ]',
    CZ:   '[ 1 0 0  0 ]\n[ 0 1 0  0 ]\n[ 0 0 1  0 ]\n[ 0 0 0 -1 ]',
    SWAP: '[ 1 0 0 0 ]\n[ 0 0 1 0 ]\n[ 0 1 0 0 ]\n[ 0 0 0 1 ]',
};

function updateMatrixPreview(name) {
    const el = document.getElementById('matrixPreview');
    el.textContent = MATRIX_STRINGS[name] || 'Matrix not available.';
}

function renderCircuitWires() {
    const wire0 = document.getElementById('wire0');
    const wire1 = document.getElementById('wire1');
    wire0.querySelectorAll('.circuit-gate-chip').forEach(e=>e.remove());
    wire1.querySelectorAll('.circuit-gate-chip').forEach(e=>e.remove());

    const twoQ = ['CNOT','CZ','SWAP'];
    circuitGates.forEach((g,i) => {
        const chip0 = document.createElement('span');
        chip0.className = 'circuit-gate-chip';
        chip0.textContent = twoQ.includes(g.gate) ? '●' : g.gate;
        if (['Rx','Ry','Rz'].includes(g.gate)) chip0.classList.add('violet-chip');
        if (twoQ.includes(g.gate)) chip0.classList.add('teal-chip');
        chip0.onclick = () => removeGateAt(i);
        chip0.title = 'Click to remove';
        wire0.appendChild(chip0);

        if (twoQ.includes(g.gate)) {
            const chip1 = document.createElement('span');
            chip1.className = 'circuit-gate-chip teal-chip';
            chip1.textContent = g.gate === 'CNOT' ? '⊕' : g.gate;
            wire1.appendChild(chip1);
        }
    });
}

function removeGateAt(idx) {
    const kept = circuitGates.filter((_,i) => i !== idx);
    state = [c(1),c(0),c(0),c(0)];
    stateHistory = [];
    circuitGates = [];
    kept.forEach(g => {
        const gname = g.gate;
        let newSt;
        if (gname==='CNOT') newSt = applyCNOT(state);
        else if (gname==='CZ') newSt = applyCZ(state);
        else if (gname==='SWAP') newSt = applySWAP(state);
        else {
            let mat;
            if (gname==='Rx') mat = rxGate(theta);
            else if (gname==='Ry') mat = ryGate(theta);
            else if (gname==='Rz') mat = rzGate(theta);
            else mat = GATES[gname];
            newSt = applySingleQubit(state, mat, 0);
        }
        stateHistory.push([...state]);
        state = newSt;
        circuitGates.push(g);
    });
    renderCircuitWires();
    updateAll();
    document.getElementById('gateLog').innerHTML = '';
    circuitGates.forEach(g => addToGateLog(g.gate));
}

function loadPreset(name) {
    resetState();
    const presets = {
        bell: ['H','CNOT'],
        ghz: ['H','CNOT'],
        qft2: ['H','S','SWAP','H'],
        superpos: ['H','H'],
    };
    (presets[name]||[]).forEach(g => applyGate(g));
}

function togglePlay() {
    isPlaying = !isPlaying;
    const btn = document.getElementById('playBtn');
    if (isPlaying) {
        btn.textContent = '⏸ Pause';
        btn.classList.add('playing');
        playInterval = setInterval(() => {
            if (currentStep >= circuitGates.length) {
                togglePlay();
                return;
            }
            currentStep++;
            updateStepDots();
            drawBloch();
        }, 700);
    } else {
        btn.textContent = '▶ Play';
        btn.classList.remove('playing');
        clearInterval(playInterval);
    }
}

function stepForward() {
    if (currentStep < circuitGates.length) currentStep++;
    updateStepDots();
}

function stepBack() {
    if (currentStep > 0) currentStep--;
    updateStepDots();
}

function applyCustomRotation() {
    const mat = [
        cmul(cexp(-phi/2), c(Math.cos(theta2/2))),
        cmul(cexp(-phi/2), c(-Math.sin(theta2/2))),
        cmul(cexp(phi/2), c(Math.sin(theta2/2))),
        cmul(cexp(phi/2), c(Math.cos(theta2/2))),
    ];
    stateHistory.push([...state]);
    state = applySingleQubit(state, mat, 0);
    circuitGates.push({gate:'U(θ,φ)', qubit:0, step:circuitGates.length});
    updateAll();
    renderCircuitWires();
    addToGateLog('U(θ,φ)');
}

function updateTheta(val) {
    theta = val / 100;
    const frac = theta/Math.PI;
    document.getElementById('thetaVal').textContent = frac.toFixed(2)+'π';
}

function updatePhi(val) {
    phi = val / 100;
    const frac = phi/Math.PI;
    document.getElementById('phiVal').textContent = frac.toFixed(2)+'π';
}

function updateTheta2(val) {
    theta2 = val / 100;
    const frac = theta2/Math.PI;
    document.getElementById('theta2Val').textContent = frac.toFixed(2)+'π';
}

function switchTab(name, el) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('pane-'+name).classList.add('active');
    if (name==='evolution') { updateEvolutionCanvas(); updateFidelityCanvas(); }
    if (name==='algo') drawAlgoCircuit(currentAlgo);
}

const algoDescs = {
    deutsch: "Deutsch's algorithm determines if f:{0,1}→{0,1} is constant or balanced with a single quantum query.",
    grover: "Grover's algorithm searches an unsorted database of N items in O(√N) queries.",
    qft: "Quantum Fourier Transform maps |x⟩ → Σ e^(2πixy/N)|y⟩.",
    qpe: "Quantum Phase Estimation estimates eigenvalue e^(2πiφ) of unitary U.",
    teleport: "Quantum teleportation transmits a qubit state using entanglement and classical bits.",
};

function selectAlgo(name, btn) {
    currentAlgo = name;
    document.querySelectorAll('#algoList .algo-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('algoDescText').textContent = algoDescs[name];
    drawAlgoCircuit(name);
}

function drawAlgoCircuit(name) {
    const canvas = document.getElementById('algoCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = 'rgba(10,16,32,0)';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = 'rgba(107,122,153,0.3)';
    ctx.font = '12px Space Mono';
    ctx.textAlign = 'center';
    ctx.fillText(`${name.toUpperCase()} Circuit Diagram`, canvas.width/2, canvas.height/2);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    updateAll();
});
