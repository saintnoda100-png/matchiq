// --- STATE MANAGEMENT ---
let balance = 2500.00;
let activeSport = 'ALL';
let betSlip = []; // Array of { matchId, matchTitle, selection, label, odds }

const matches = [
  {
    id: 'm1',
    sport: 'Football',
    league: 'UEFA Champions League',
    time: "LIVE 64'",
    isLive: true,
    home: 'Real Madrid',
    away: 'Manchester City',
    score: '2 - 2',
    odds: { home: 2.35, draw: 3.10, away: 2.85 }
  },
  {
    id: 'm2',
    sport: 'Football',
    league: 'Premier League',
    time: "LIVE 28'",
    isLive: true,
    home: 'Arsenal',
    away: 'Liverpool',
    score: '1 - 0',
    odds: { home: 1.85, draw: 3.60, away: 4.10 }
  },
  {
    id: 'm3',
    sport: 'Basketball',
    league: 'NBA Regular Season',
    time: 'Q3 04:12',
    isLive: true,
    home: 'LA Lakers',
    away: 'Golden State Warriors',
    score: '88 - 84',
    odds: { home: 1.72, draw: null, away: 2.15 }
  },
  {
    id: 'm4',
    sport: 'Esports',
    league: 'CS2 Major Championship',
    time: 'MAP 3',
    isLive: true,
    home: 'Natus Vincere',
    away: 'FaZe Clan',
    score: '11 - 9',
    odds: { home: 1.65, draw: null, away: 2.25 }
  },
  {
    id: 'm5',
    sport: 'Football',
    league: 'Serie A',
    time: 'Today, 20:45',
    isLive: false,
    home: 'Inter Milan',
    away: 'AC Milan',
    score: 'vs',
    odds: { home: 1.95, draw: 3.45, away: 3.80 }
  },
  {
    id: 'm6',
    sport: 'Basketball',
    league: 'NBA Regular Season',
    time: 'Today, 22:00',
    isLive: false,
    home: 'Boston Celtics',
    away: 'Denver Nuggets',
    score: 'vs',
    odds: { home: 1.80, draw: null, away: 2.05 }
  }
];

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  renderMatches();
  setupSportFilters();
  startLiveOddsEngine();
});

// --- RENDER MATCHES ---
function renderMatches(updatedIds = {}) {
  const container = document.getElementById('matches-container');
  const filtered = activeSport === 'ALL'
    ? matches
    : matches.filter(m => m.sport === activeSport);

  container.innerHTML = filtered.map(match => {
    const isSelected = (type) => betSlip.some(item => item.matchId === match.id && item.selection === type);
    const getFlashClass = (type) => updatedIds[`${match.id}-${type}`] || '';

    return `
      <div class="bg-[#111827]/90 hover:bg-[#141d30] border border-slate-800/90 rounded-2xl p-4 transition duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <!-- Match Info -->
        <div class="space-y-1.5 flex-1">
          <div class="flex items-center gap-2 text-xs">
            ${match.isLive
              ? `<span class="flex items-center gap-1 text-rose-400 font-bold"><span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>${match.time}</span>`
              : `<span class="text-slate-400 font-medium">${match.time}</span>`
            }
            <span class="text-slate-600">•</span>
            <span class="text-slate-400 font-medium">${match.league}</span>
          </div>

          <div class="flex items-center justify-between md:justify-start md:gap-6">
            <div>
              <div class="font-bold text-slate-100 text-base">${match.home}</div>
              <div class="font-bold text-slate-100 text-base">${match.away}</div>
            </div>
            <div class="font-mono text-sm font-bold px-3 py-1 rounded-lg bg-slate-900/90 border border-slate-800 text-emerald-400">
              ${match.score}
            </div>
          </div>
        </div>

        <!-- Odds Buttons -->
        <div class="grid ${match.odds.draw ? 'grid-cols-3' : 'grid-cols-2'} gap-2.5 w-full md:w-80">
          ${renderOddsButton(match, 'home', '1', match.odds.home, isSelected('home'), getFlashClass('home'))}
          ${match.odds.draw ? renderOddsButton(match, 'draw', 'X', match.odds.draw, isSelected('draw'), getFlashClass('draw')) : ''}
          ${renderOddsButton(match, 'away', '2', match.odds.away, isSelected('away'), getFlashClass('away'))}
        </div>

      </div>
    `;
  }).join('');
}

function renderOddsButton(match, selection, label, value, active, flashClass) {
  const baseStyle = active
    ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20'
    : 'bg-[#161f33] hover:bg-[#1e2942] border-slate-800 text-white';

  return `
    <button onclick="toggleSelection('${match.id}', '${selection}')"
      class="${baseStyle} ${flashClass} border rounded-xl py-2.5 px-3 flex flex-col items-center justify-center transition duration-150 cursor-pointer">
      <span class="text-[11px] font-semibold ${active ? 'text-slate-900' : 'text-slate-400'}">${label}</span>
      <span class="font-mono font-bold text-sm">${value.toFixed(2)}</span>
    </button>
  `;
}

// --- BET SLIP LOGIC ---
function toggleSelection(matchId, selection) {
  const match = matches.find(m => m.id === matchId);
  const existingIndex = betSlip.findIndex(item => item.matchId === matchId);

  const labelMap = {
    home: match.home,
    draw: 'Draw',
    away: match.away
  };

  if (existingIndex > -1) {
    // If clicking the exact same button, remove it
    if (betSlip[existingIndex].selection === selection) {
      betSlip.splice(existingIndex, 1);
    } else {
      // Switch selection on same match
      betSlip[existingIndex] = {
        matchId,
        matchTitle: `${match.home} vs ${match.away}`,
        selection,
        label: labelMap[selection],
        odds: match.odds[selection]
      };
    }
  } else {
    betSlip.push({
      matchId,
      matchTitle: `${match.home} vs ${match.away}`,
      selection,
      label: labelMap[selection],
      odds: match.odds[selection]
    });
  }

  renderMatches();
  renderBetSlip();
}

function removeSelection(matchId) {
  betSlip = betSlip.filter(item => item.matchId !== matchId);
  renderMatches();
  renderBetSlip();
}

function clearSlip() {
  betSlip = [];
  renderMatches();
  renderBetSlip();
}

function renderBetSlip() {
  const container = document.getElementById('slip-items');
  const countBadge = document.getElementById('slip-count');
  const typeBadge = document.getElementById('bet-type-badge');
  const boostBar = document.getElementById('boost-bar');

  countBadge.textContent = betSlip.length;
  typeBadge.textContent = betSlip.length > 1 ? `Parlay (${betSlip.length} Legs)` : 'Single';

  // Update parlay progress bar in sidebar
  const boostPct = Math.min((betSlip.length / 3) * 100, 100);
  if (boostBar) boostBar.style.width = `${boostPct}%`;

  if (betSlip.length === 0) {
    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center text-slate-500 px-4">
        <svg class="w-12 h-12 mb-3 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p class="text-sm font-medium text-slate-400">Your bet slip is empty</p>
        <p class="text-xs mt-1">Select any odds from the matches to start building your bet.</p>
      </div>`;
  } else {
    container.innerHTML = betSlip.map(item => `
      <div class="bg-[#161f33] border border-slate-800 rounded-xl p-3 relative group">
        <button onclick="removeSelection('${item.matchId}')"
          class="absolute top-2.5 right-2.5 text-slate-500 hover:text-rose-400 text-xs font-bold">✕</button>
        <div class="text-[11px] text-slate-400 pr-4">${item.matchTitle}</div>
        <div class="flex items-center justify-between mt-1.5">
          <span class="font-bold text-sm text-white">${item.label}</span>
          <span class="font-mono text-sm font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
            ${item.odds.toFixed(2)}
          </span>
        </div>
      </div>
    `).join('');
  }

  updateCalculations();
}

function setQuickStake(amount) {
  document.getElementById('stake-input').value = amount;
  updateCalculations();
}

function updateCalculations() {
  const stake = parseFloat(document.getElementById('stake-input').value) || 0;
  const totalOddsEl = document.getElementById('total-odds');
  const estPayoutEl = document.getElementById('est-payout');
  const boostRow = document.getElementById('boost-row');
  const boostAmountEl = document.getElementById('boost-amount');
  const placeBtn = document.getElementById('place-bet-btn');

  if (betSlip.length === 0 || stake <= 0) {
    totalOddsEl.textContent = '0.00';
    estPayoutEl.textContent = '$0.00';
    boostRow.classList.add('hidden');
    placeBtn.disabled = true;
    placeBtn.className = 'w-full py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider transition duration-200 bg-slate-800 text-slate-500 cursor-not-allowed';
    return;
  }

  const combinedOdds = betSlip.reduce((acc, item) => acc * item.odds, 1);
  let rawPayout = stake * combinedOdds;
  let boostBonus = 0;

  if (betSlip.length >= 3) {
    boostBonus = (rawPayout - stake) * 0.15;
    boostRow.classList.remove('hidden');
    boostAmountEl.textContent = `+$${boostBonus.toFixed(2)}`;
  } else {
    boostRow.classList.add('hidden');
  }

  const finalPayout = rawPayout + boostBonus;

  totalOddsEl.textContent = combinedOdds.toFixed(2);
  estPayoutEl.textContent = `$${finalPayout.toFixed(2)}`;

  placeBtn.disabled = false;
  placeBtn.className = 'w-full py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider transition duration-200 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-lg shadow-emerald-500/25 cursor-pointer';
}

// --- ACTIONS & WALLET ---
function placeBet() {
  const stake = parseFloat(document.getElementById('stake-input').value) || 0;

  if (stake > balance) {
    showToast('Insufficient wallet balance!', true);
    return;
  }

  balance -= stake;
  updateBalanceUI();
  showToast(`Wager of $${stake.toFixed(2)} placed on ${betSlip.length} selection(s)!`);
  clearSlip();
}

function depositFunds() {
  balance += 500;
  updateBalanceUI();
  showToast('Added $500.00 demo funds to wallet!');
}

function updateBalanceUI() {
  document.getElementById('user-balance').textContent = `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  const msg = document.getElementById('toast-msg');
  msg.textContent = message;

  toast.className = `fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 border ${isError ? 'border-rose-500' : 'border-emerald-500/50'} text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 transition-all duration-300 z-50 opacity-100 translate-y-0`;

  setTimeout(() => {
    toast.classList.add('opacity-0', 'pointer-events-none');
  }, 3000);
}

// --- SPORT FILTERING ---
function setupSportFilters() {
  document.querySelectorAll('.sport-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeSport = btn.dataset.sport;

      document.querySelectorAll('.sport-btn').forEach(b => {
        b.className = 'sport-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800/60 hover:text-white font-medium text-sm transition';
      });
      btn.className = 'sport-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 font-semibold text-sm transition';

      renderMatches();
    });
  });
}

// --- LIVE ODDS SIMULATION ENGINE ---
function startLiveOddsEngine() {
  setInterval(() => {
    const liveMatches = matches.filter(m => m.isLive);
    const randomMatch = liveMatches[Math.floor(Math.random() * liveMatches.length)];
    const keys = Object.keys(randomMatch.odds).filter(k => randomMatch.odds[k] !== null);
    const randomKey = keys[Math.floor(Math.random() * keys.length)];

    const delta = (Math.random() * 0.14 - 0.07);
    const oldVal = randomMatch.odds[randomKey];
    const newVal = Math.max(1.10, parseFloat((oldVal + delta).toFixed(2)));

    if (newVal !== oldVal) {
      randomMatch.odds[randomKey] = newVal;

      // Sync if already inside betSlip
      const slipItem = betSlip.find(i => i.matchId === randomMatch.id && i.selection === randomKey);
      if (slipItem) {
        slipItem.odds = newVal;
        renderBetSlip();
      }

      const flashClass = newVal > oldVal ? 'odds-up' : 'odds-down';
      renderMatches({ [`${randomMatch.id}-${randomKey}`]: flashClass });
    }
  }, 3200);
}