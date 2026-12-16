/*
 * Gruvras: a slot in the Megaways style.
 *
 * Six reels get 2 to 7 rows each spin. A win is the same symbol on at least
 * three reels in a row from the left, anywhere on each reel: every such path
 * is a "way". Winning symbols explode, the rest fall down and new ones tumble
 * in (an avalanche), and every avalanche in a row raises the multiplier.
 * A bonus symbol on each of the first three reels gives 10 free spins.
 *
 * The game engine from the original project, running on its own with play money.
 */

// DOM elements
const game = document.getElementById('game')
const reelsContainer = document.getElementById('reels')
const spinButton = document.getElementById('spinButton')
const multiplierDisplay = document.getElementById('multiplier')
const multiplierLabel = document.getElementById('multiplier-label')
const message = document.getElementById('message')
const balanceDisplay = document.getElementById('balance')
const betInput = document.getElementById('bet-amount')
const betDown = document.getElementById('bet-down')
const betUp = document.getElementById('bet-up')
const winDisplay = document.getElementById('win')
const banner = document.getElementById('banner')
const refillButton = document.getElementById('refill')
const rules = document.getElementById('rules')

// Constants
const REEL_COUNT = 6
const MIN_ROWS = 2
const MAX_ROWS = 7
const COLUMN_HEIGHT_PX = 490
const BASE_MULTIPLIERS = [1, 2, 3, 5]
const FREE_MULTIPLIERS = [3, 3, 5, 5, 9, 9, 15, 15, 15, 15]
const FREE_SPINS = 10
const START_BALANCE = 1000
const BET_LEVELS = [1, 2, 5, 10, 20, 50, 100]
// A way pays its paytable value × PAY_SCALE × the bet. Set by simulating
// millions of spins, so the game pays back about 96 % of what is bet.
const PAY_SCALE = 0.0115

// State
let isSpinning = false
let avalancheCount = 0
let freeSpinActive = false
let freeSpinsLeft = 0
let balance = START_BALANCE
let betLevel = 3
let currentBet = 0
let spinTotalWin = 0

// Symbols: how often they land (weight), what a way pays for 3, 4, 5 and 6
// reels, and the colours they shatter into.
const WILD_SYMBOL = 'dynamit'
const BONUS_SYMBOL = 'vagn'
const weightedSymbols = [
  { symbol: 'safir', name: 'Safir', weight: 20, pays: [1, 2, 4, 8], shards: ['#6aa6ff', '#2f6fe0', '#a9cdff'] },
  { symbol: 'smaragd', name: 'Smaragd', weight: 15, pays: [1, 2, 5, 10], shards: ['#6fe09c', '#25a95e', '#9cf0bd'] },
  { symbol: 'ametist', name: 'Ametist', weight: 15, pays: [1, 3, 6, 12], shards: ['#cf9cf5', '#9b59d0', '#ead2ff'] },
  { symbol: 'rubin', name: 'Rubin', weight: 10, pays: [2, 4, 8, 16], shards: ['#ff8396', '#e0284a', '#ffb3bf'] },
  { symbol: 'topas', name: 'Topas', weight: 10, pays: [2, 4, 8, 16], shards: ['#ffe08a', '#f2a922', '#fff1bf'] },
  { symbol: 'hacka', name: 'Hacka', weight: 10, pays: [3, 6, 12, 25], shards: ['#c9d2da', '#8a96a3', '#9c5f2a'] },
  { symbol: 'lykta', name: 'Lykta', weight: 10, pays: [3, 6, 12, 25], shards: ['#ffd27a', '#ff9a2e', '#4a5058'] },
  { symbol: 'guld', name: 'Guld', weight: 5, pays: [5, 10, 25, 50], shards: ['#ffe27a', '#f7c33c', '#c98510'] },
  { symbol: WILD_SYMBOL, name: 'Wild', weight: 1, shards: ['#ff6a4d', '#d62d1f', '#ffd34a'] },
  { symbol: BONUS_SYMBOL, name: 'Bonus', weight: 4, shards: ['#ffd95a', '#6e7a86', '#3fd17a'] },
]
const symbolInfo = Object.fromEntries(weightedSymbols.map((o) => [o.symbol, o]))
const TOTAL_WEIGHT = weightedSymbols.reduce((sum, o) => sum + o.weight, 0)

const money = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK' })
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

function updateBalanceDisplay() {
  balanceDisplay.textContent = money.format(balance)
}

function updateBet() {
  const bet = BET_LEVELS[betLevel]
  betInput.value = bet
  betInput.textContent = money.format(bet).replace(',00', '')
  setControls(!isSpinning)
}

function setControls(enabled) {
  spinButton.disabled = !enabled
  betDown.disabled = !enabled || betLevel === 0
  betUp.disabled = !enabled || betLevel === BET_LEVELS.length - 1
}

function randomSymbol() {
  let r = Math.random() * TOTAL_WEIGHT
  for (const o of weightedSymbols) {
    if (r < o.weight) return o
    r -= o.weight
  }
  return weightedSymbols[0]
}

function makeSymbol(h) {
  const info = randomSymbol()
  const sym = document.createElement('div')
  sym.className = 'symbol'
  const img = document.createElement('img')
  img.src = `symbols/${info.symbol}.webp`
  img.alt = info.name
  img.className = 'symbol-img'
  img.draggable = false
  sym.appendChild(img)
  sym.style.height = `${h}px`
  sym.dataset.height = h
  sym.dataset.symbol = info.symbol
  return sym
}

/** The symbols of a reel (not the shards flying around in it). */
const symbolsIn = (col) => Array.from(col.querySelectorAll(':scope > .symbol'))

function createReels() {
  reelsContainer.innerHTML = ''
  for (let c = 0; c < REEL_COUNT; c++) {
    const col = document.createElement('div')
    col.className = 'reel-column spinning'
    const rows = MIN_ROWS + Math.floor(Math.random() * (MAX_ROWS - MIN_ROWS + 1))
    col.dataset.rows = rows
    const h = COLUMN_HEIGHT_PX / rows
    for (let r = 0; r < rows; r++) {
      const sym = makeSymbol(h)
      sym.style.top = `${-h * (r + 1)}px`
      col.appendChild(sym)
      setTimeout(() => {
        sym.style.transition = 'top 0.6s cubic-bezier(0.25, 1, 0.5, 1)'
        sym.style.top = `${(rows - 1 - r) * h}px`
        sym.classList.add('land', 'bounce')
        spawnRubbleParticles(sym)
        setTimeout(() => sym.classList.remove('bounce', 'land'), 600)
      }, 50 + c * 70 + r * 60)
    }
    reelsContainer.appendChild(col)
  }
  setTimeout(() => {
    document.querySelectorAll('.reel-column').forEach((c) => c.classList.remove('spinning'))
  }, 1000)
}

function clearWins() {
  document.querySelectorAll('.symbol.win').forEach((s) => s.classList.remove('win'))
}

/**
 * Marks every winning symbol and returns what the ways pay together, in
 * paytable units. Each path starts on the first reel and goes as far right
 * as the symbol (or a wild) keeps turning up.
 */
function checkWin() {
  clearWins()
  const cols = Array.from(reelsContainer.children)
  let value = 0
  function extendPath(path, colIndex, targetSymbol) {
    const matches = symbolsIn(cols[colIndex])
      .filter((s) => s.dataset.symbol === targetSymbol || s.dataset.symbol === WILD_SYMBOL)
    return matches.map((match) => [...path, match])
  }
  symbolsIn(cols[0]).forEach((start) => {
    const startSymbol = start.dataset.symbol
    if (startSymbol === BONUS_SYMBOL) return
    // A wild on the first reel stands in for whatever the second reel has.
    const baseCandidates = startSymbol === WILD_SYMBOL
      ? [...new Set(symbolsIn(cols[1]).map((s) => s.dataset.symbol))].filter((s) => s !== WILD_SYMBOL && s !== BONUS_SYMBOL)
      : [startSymbol]
    baseCandidates.forEach((candidate) => {
      let paths = [[start]]
      for (let i = 1; i < cols.length; i++) {
        const newPaths = []
        for (const path of paths) newPaths.push(...extendPath(path, i, candidate))
        if (newPaths.length === 0) break
        paths = newPaths
      }
      paths.forEach((path) => {
        if (path.length >= 3) {
          path.forEach((s) => s.classList.add('win'))
          value += symbolInfo[candidate].pays[path.length - 3]
        }
      })
    })
  })
  return value
}

function checkBonusTrigger() {
  const cols = Array.from(reelsContainer.children)
  const hits = [0, 1, 2].map((i) => symbolsIn(cols[i]).find((s) => s.dataset.symbol === BONUS_SYMBOL))
  if (!hits.every(Boolean)) return false
  hits.forEach((s) => s.classList.add('bonus-hit'))
  return true
}

function freeMultiplier() {
  const idx = FREE_SPINS - freeSpinsLeft
  return FREE_MULTIPLIERS[Math.min(idx, FREE_MULTIPLIERS.length - 1)]
}

function currentMultiplier() {
  return freeSpinActive ? freeMultiplier() : BASE_MULTIPLIERS[Math.min(avalancheCount, BASE_MULTIPLIERS.length - 1)]
}

function showMultiplier(mult) {
  multiplierDisplay.textContent = `x${mult}`
  multiplierDisplay.classList.remove('bump')
  void multiplierDisplay.offsetWidth
  multiplierDisplay.classList.add('bump')
}

/** The amount flies up from the reels; the Vinst meter adds it up. */
function showWinAmount(amount, mult) {
  const winEl = document.createElement('div')
  winEl.className = 'win-display'
  winEl.textContent = `+${money.format(amount)}`
  if (mult > 1) {
    const m = document.createElement('span')
    m.textContent = ` x${mult}`
    winEl.appendChild(m)
  }
  reelsContainer.parentElement.appendChild(winEl)
  setTimeout(() => winEl.remove(), 1600)
  winDisplay.textContent = money.format(spinTotalWin)
}

function explodeSymbol(symbol) {
  const img = symbol.querySelector('img')
  if (img) img.style.display = 'none'
  const colors = symbolInfo[symbol.dataset.symbol]?.shards || ['#bbb', '#999', '#777']
  const count = 18
  const parent = symbol.parentElement
  for (let i = 0; i < count; i++) {
    const frag = document.createElement('div')
    frag.className = 'symbol-fragment'
    frag.style.background = colors[Math.floor(Math.random() * colors.length)]
    const dx = (Math.random() - 0.5) * 120
    const dy = (Math.random() - 0.5) * 80
    frag.style.left = `${symbol.offsetLeft + symbol.offsetWidth / 2}px`
    frag.style.top = `${symbol.offsetTop + symbol.offsetHeight / 2}px`
    frag.style.setProperty('--dx', `${dx}px`)
    frag.style.setProperty('--dy', `${dy}px`)
    parent.appendChild(frag)
    setTimeout(() => frag.remove(), 800)
  }
  parent.classList.add('shake')
  setTimeout(() => parent.classList.remove('shake'), 300)
}

function performAvalanche() {
  document.querySelectorAll('.reel-column').forEach((col) => {
    const rows = parseInt(col.dataset.rows, 10)
    const h = COLUMN_HEIGHT_PX / rows
    const slots = []
    symbolsIn(col).forEach((el) => {
      const rowIdx = Math.round(parseFloat(el.style.top) / h)
      slots[rowIdx] = el
    })
    slots.forEach((el, i) => {
      if (el && el.classList.contains('win')) {
        explodeSymbol(el)
        col.removeChild(el)
        slots[i] = null
      }
    })
    let write = rows - 1
    for (let read = rows - 1; read >= 0; read--) {
      if (slots[read]) {
        slots[read].style.top = `${write * h}px`
        slots[write] = slots[read]
        write--
      }
    }
    for (let r = write; r >= 0; r--) {
      const sym = makeSymbol(h)
      sym.style.top = `${-h * (write - r + 1)}px`
      col.appendChild(sym)
      setTimeout(() => {
        sym.style.transition = 'top 0.6s cubic-bezier(0.25, 1, 0.5, 1)'
        sym.style.top = `${r * h}px`
        sym.classList.add('land', 'bounce')
        spawnRubbleParticles(sym)
        setTimeout(() => sym.classList.remove('bounce', 'land'), 600)
      }, 20)
    }
  })
}

function spawnRubbleParticles(target, count = 6) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div')
    p.className = 'rubble-particle'
    const dx = (Math.random() - 0.5) * 80 + 'px'
    const dy = (Math.random() - 0.2) * 40 + 'px'
    p.style.setProperty('--dx', dx)
    p.style.setProperty('--dy', dy)
    p.style.left = '50%'
    p.style.bottom = '0'
    target.appendChild(p)
    setTimeout(() => p.remove(), 600)
  }
}

/** One spin and every avalanche after it. Returns whether it triggered the bonus. */
async function playRound() {
  spinTotalWin = 0
  avalancheCount = 0
  showMultiplier(currentMultiplier())
  createReels()
  await wait(1150)

  const bonus = !freeSpinActive && checkBonusTrigger()
  let value = checkWin()
  while (value > 0) {
    const mult = currentMultiplier()
    showMultiplier(mult)
    const payout = currentBet * mult * value * PAY_SCALE
    balance += payout
    spinTotalWin += payout
    message.textContent = avalancheCount === 0 ? 'Vinst!' : `Ras ${avalancheCount + 1} i rad!`
    showWinAmount(payout, mult)
    updateBalanceDisplay()
    await wait(950)
    performAvalanche()
    avalancheCount++
    if (!freeSpinActive) showMultiplier(currentMultiplier())
    await wait(950)
    value = checkWin()
  }

  if (spinTotalWin > 0) {
    const times = spinTotalWin / currentBet
    message.textContent = times >= 20 ? `Storvinst! ${money.format(spinTotalWin)}` : `Du vann ${money.format(spinTotalWin)}`
    message.classList.toggle('is-big', times >= 20)
  } else {
    message.textContent = freeSpinActive ? 'Ingen vinst på den här.' : 'Ingen vinst den här gången.'
    message.classList.remove('is-big')
  }
  return bonus
}

async function playFreeSpins() {
  message.textContent = 'Bonus! Tre gruvvagnar.'
  await wait(1200)
  freeSpinActive = true
  freeSpinsLeft = FREE_SPINS
  banner.hidden = false
  game.classList.add('is-bonus')
  multiplierLabel.textContent = 'Gratissnurr'
  showMultiplier(freeMultiplier())
  await wait(2600)
  banner.hidden = true

  let bonusTotal = 0
  while (freeSpinsLeft > 0) {
    message.textContent = `Gratissnurr ${FREE_SPINS - freeSpinsLeft + 1} av ${FREE_SPINS}`
    await playRound()
    bonusTotal += spinTotalWin
    freeSpinsLeft--
    await wait(900)
  }

  freeSpinActive = false
  game.classList.remove('is-bonus')
  multiplierLabel.textContent = 'Multiplikator'
  showMultiplier(1)
  message.textContent = `Gratissnurren gav ${money.format(bonusTotal)}`
  message.classList.add('is-big')
  winDisplay.textContent = money.format(bonusTotal)
}

async function spin() {
  if (isSpinning || rules.open) return
  currentBet = BET_LEVELS[betLevel]
  if (balance < currentBet) {
    outOfMoney()
    return
  }
  isSpinning = true
  setControls(false)
  message.classList.remove('is-big')
  message.textContent = ''
  winDisplay.textContent = money.format(0)
  balance -= currentBet
  updateBalanceDisplay()

  if (await playRound()) await playFreeSpins()

  isSpinning = false
  setControls(true)
  if (balance < BET_LEVELS[0]) outOfMoney()
}

function outOfMoney() {
  message.textContent = balance < BET_LEVELS[0] ? 'Låtsaspengarna är slut.' : 'Saldot räcker inte. Sänk insatsen.'
  refillButton.hidden = balance >= BET_LEVELS[0]
}

function fillPaytable() {
  const body = rules.querySelector('tbody')
  body.innerHTML = ''
  const bet = BET_LEVELS[betLevel]
  for (const o of weightedSymbols) {
    const row = document.createElement('tr')
    const name = document.createElement('th')
    name.scope = 'row'
    const icon = document.createElement('img')
    icon.src = `symbols/${o.symbol}.webp`
    icon.alt = ''
    name.append(icon, o.name)
    row.appendChild(name)
    if (o.pays) {
      for (const pay of o.pays) {
        const cell = document.createElement('td')
        cell.textContent = money.format(pay * PAY_SCALE * bet)
        row.appendChild(cell)
      }
    } else {
      const cell = document.createElement('td')
      cell.colSpan = 4
      cell.textContent = o.symbol === WILD_SYMBOL ? 'Ersätter alla utom bonus' : 'På hjul 1–3 ger 10 gratissnurr'
      row.appendChild(cell)
    }
    body.appendChild(row)
  }
}

/** The game has a fixed size; it is scaled to fit any window, from a phone to a big screen. */
function fit() {
  const scale = Math.min((innerWidth - 16) / game.offsetWidth, (innerHeight - 16) / game.offsetHeight, 1.35)
  game.style.scale = Math.max(scale, 0.3)
}

spinButton.addEventListener('click', spin)
betDown.addEventListener('click', () => {
  betLevel = Math.max(0, betLevel - 1)
  updateBet()
})
betUp.addEventListener('click', () => {
  betLevel = Math.min(BET_LEVELS.length - 1, betLevel + 1)
  updateBet()
})
refillButton.addEventListener('click', () => {
  balance = START_BALANCE
  refillButton.hidden = true
  updateBalanceDisplay()
  message.textContent = 'Påfyllt. Lycka till!'
})
document.getElementById('rules-open').addEventListener('click', () => {
  fillPaytable()
  rules.showModal()
})
// Space always spins, like on a real machine (Enter still presses the focused button).
const spaceSpins = (event) => event.code === 'Space' && !event.target.closest('dialog')
document.addEventListener('keydown', (event) => {
  if (!spaceSpins(event)) return
  event.preventDefault()
  if (!event.repeat) spin()
})
document.addEventListener('keyup', (event) => {
  if (spaceSpins(event)) event.preventDefault()
})
addEventListener('resize', fit)
document.fonts.ready.then(fit)

updateBalanceDisplay()
updateBet()
fit()
createReels()
