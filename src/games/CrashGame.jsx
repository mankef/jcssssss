import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const CrashGame = ({ balance, setBalance, onBet, onWin }) => {
  const [betAmount, setBetAmount] = useState(0.1)
  const [multiplier, setMultiplier] = useState(1.0)
  const [gameState, setGameState] = useState('waiting')
  const [betPlaced, setBetPlaced] = useState(false)
  const [crashPoint, setCrashPoint] = useState(null)
  const [history, setHistory] = useState([2.34, 1.12, 5.67, 1.89, 3.45, 2.15, 1.45, 7.89])
  const [result, setResult] = useState(null)
  const [autoCashout, setAutoCashout] = useState(5.0)
  const [showHistory, setShowHistory] = useState(false)
  
  const canvasRef = useRef(null)
  const animationRef = useRef(null)

  const generateCrashPoint = () => {
    const r = Math.random()
    return Math.max(1.0, (1 / (1 - r * 0.97)))
  }

  const startGame = () => {
    if (betPlaced && balance < betAmount) {
      setResult({ message: 'INSUFFICIENT FUNDS', win: false })
      return
    }

    if (betPlaced) {
      setBalance(prev => prev - betAmount)
      onBet(betAmount, 'crash')
    }

    const crash = generateCrashPoint()
    setCrashPoint(crash)
    setMultiplier(1.0)
    setGameState('flying')
    setResult(null)

    let currentMultiplier = 1.0
    const startTime = Date.now()

    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000
      currentMultiplier = Math.pow(Math.E, elapsed * 0.6)

      // Check auto cashout
      if (betPlaced && autoCashout > 1.0 && currentMultiplier >= autoCashout) {
        cashOut()
        return
      }

      if (currentMultiplier >= crash) {
        setMultiplier(crash)
        setGameState('crashed')
        setHistory(prev => [crash, ...prev.slice(0, 7)])
        if (betPlaced) {
          setResult({ 
            message: `ROCKET CRASHED AT ${crash.toFixed(2)}x`, 
            win: false 
          })
        }
        setBetPlaced(false)
        return
      }

      setMultiplier(currentMultiplier)
      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)
  }

  const cashOut = () => {
    if (gameState !== 'flying' || !betPlaced) return

    cancelAnimationFrame(animationRef.current)
    const winAmount = betAmount * multiplier
    setBalance(prev => prev + winAmount)
    if (onWin) onWin(winAmount)
    setGameState('cashed')
    setResult({
      message: `CASHED OUT AT ${multiplier.toFixed(2)}x!`,
      winAmount: winAmount,
      win: true
    })
    setBetPlaced(false)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const width = canvas.width
    const height = canvas.height

    // Clear with gradient
    const gradient = ctx.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, '#0d0d0d')
    gradient.addColorStop(1, '#1a1a2e')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)

    // Draw grid
    ctx.strokeStyle = '#00ff4120'
    ctx.lineWidth = 0.5
    for (let i = 0; i <= 10; i++) {
      ctx.beginPath()
      ctx.moveTo((width / 10) * i, 0)
      ctx.lineTo((width / 10) * i, height)
      ctx.stroke()
    }

    // Draw curve with gradient
    if (gameState === 'flying' || gameState === 'crashed' || gameState === 'cashed') {
      const lineGradient = ctx.createLinearGradient(0, height, width, 0)
      if (gameState === 'crashed') {
        lineGradient.addColorStop(0, '#ff4444')
        lineGradient.addColorStop(1, '#ff8800')
      } else {
        lineGradient.addColorStop(0, '#00ff41')
        lineGradient.addColorStop(1, '#39ff14')
      }

      ctx.beginPath()
      ctx.strokeStyle = lineGradient
      ctx.lineWidth = 4
      ctx.lineCap = 'round'

      const maxX = Math.min(multiplier / 15, 1) * width
      const startY = height - 20

      ctx.moveTo(0, startY)

      for (let x = 0; x <= maxX; x += 2) {
        const progress = x / width
        const y = startY - Math.pow(progress, 1.8) * (height - 40)
        ctx.lineTo(x, Math.max(20, y))
      }

      ctx.stroke()

      // Draw rocket
      if (gameState !== 'crashed') {
        const rocketX = maxX
        const rocketY = startY - Math.pow((maxX / width), 1.8) * (height - 40)
        
        // Rocket flame
        ctx.fillStyle = multiplier > 3 ? '#ff8800' : '#ffff00'
        ctx.beginPath()
        ctx.ellipse(rocketX - 25, Math.max(30, rocketY), 8, 15, 0, 0, Math.PI * 2)
        ctx.fill()
        
        // Rocket body
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.ellipse(rocketX, Math.max(30, rocketY), 15, 25, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Draw multiplier markers
    ctx.fillStyle = '#ffffff40'
    ctx.font = '12px Arial'
    for (let i = 1; i <= 10; i++) {
      const x = (i / 10) * width
      ctx.fillText(`${i}x`, x - 10, height - 5)
    }
  }, [multiplier, gameState])

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (gameState === 'crashed' || gameState === 'cashed') {
      const timeout = setTimeout(() => {
        setGameState('waiting')
        setMultiplier(1.0)
      }, 4000)
      return () => clearTimeout(timeout)
    }
  }, [gameState])

  const quickBetAmounts = [0.1, 0.5, 1, 5, 10]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="game-card-gradient rounded-2xl border border-white/10 backdrop-blur-sm overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
              <span className="text-2xl">🚀</span>
            </div>
            <div>
              <h2 className="font-casino text-2xl bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
                FROG ROCKET
              </h2>
              <p className="text-sm text-gray-400">Ride the rocket to the moon!</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <span className="text-xl">📈</span>
          </motion.button>
        </div>
      </div>

      <div className="p-6">
        {/* Multiplier Display */}
        <div className={`relative overflow-hidden rounded-xl p-6 mb-6 ${
          gameState === 'crashed'
            ? 'bg-gradient-to-r from-red-900/30 to-orange-900/30'
            : gameState === 'cashed'
            ? 'bg-gradient-to-r from-green-900/30 to-emerald-900/30'
            : 'bg-gradient-to-r from-gray-900/50 to-black/50'
        } border ${gameState === 'crashed' ? 'border-red-500/50' : 'border-green-500/30'}`}>
          
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-2">CURRENT MULTIPLIER</p>
            <motion.p 
              key={multiplier}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              className={`font-casino text-6xl ${
                gameState === 'crashed' 
                  ? 'text-red-500' 
                  : gameState === 'cashed'
                  ? 'text-green-400'
                  : 'bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent'
              }`}
            >
              {multiplier.toFixed(2)}x
            </motion.p>
            <p className="text-sm text-gray-500 mt-2">
              {gameState === 'waiting' && 'Place your bet and launch!'}
              {gameState === 'flying' && 'Rocket is flying...'}
              {gameState === 'crashed' && 'Rocket exploded!'}
              {gameState === 'cashed' && 'Successfully cashed out!'}
            </p>
          </div>

          {/* Auto cashout indicator */}
          {betPlaced && autoCashout > 1.0 && (
            <div className="absolute top-4 right-4 bg-black/50 rounded-lg p-2">
              <p className="text-xs text-gray-400">Auto cashout at</p>
              <p className="text-sm font-bold text-yellow-400">{autoCashout.toFixed(1)}x</p>
            </div>
          )}
        </div>

        {/* Graph */}
        <div className="mb-6 rounded-xl overflow-hidden bg-black/30">
          <canvas
            ref={canvasRef}
            width={400}
            height={200}
            className="w-full"
          />
        </div>

        {/* Result Display */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`rounded-xl p-4 mb-6 ${
                result.win
                  ? 'bg-gradient-to-r from-green-900/30 to-emerald-900/30 border border-green-500/50'
                  : 'bg-gradient-to-r from-red-900/30 to-orange-900/30 border border-red-500/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`font-casino ${result.win ? 'text-green-400' : 'text-red-400'}`}>
                    {result.message}
                  </p>
                  {result.winAmount && (
                    <p className="text-lg font-bold text-white mt-1">
                      +{result.winAmount.toFixed(2)} TON
                    </p>
                  )}
                </div>
                {result.win ? (
                  <span className="text-2xl">💰</span>
                ) : (
                  <span className="text-2xl">⚠️</span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Graph */}
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 bg-black/30 rounded-xl p-4"
          >
            <h3 className="font-casino text-lg mb-3 text-white">Recent Games</h3>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {history.map((h, i) => (
                <div
                  key={i}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg flex flex-col items-center justify-center ${
                    h >= 2 ? 'bg-green-900/30' : 'bg-red-900/30'
                  }`}
                >
                  <span className={`text-2xl ${h >= 2 ? 'text-green-400' : 'text-red-400'}`}>
                    {h.toFixed(2)}x
                  </span>
                  <span className="text-xs text-gray-400 mt-1">Game {i + 1}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Quick Bet Amounts */}
        <div className="mb-6">
          <p className="text-sm text-gray-400 mb-3">Quick Bet</p>
          <div className="flex flex-wrap gap-2">
            {quickBetAmounts.map(amount => (
              <motion.button
                key={amount}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setBetAmount(amount)}
                className={`px-4 py-2 rounded-lg transition-all ${
                  betAmount === amount
                    ? 'bg-gradient-to-r from-green-500 to-cyan-500 text-white'
                    : 'bg-white/5 hover:bg-white/10 text-gray-300'
                }`}
                disabled={gameState === 'flying'}
              >
                {amount} TON
              </motion.button>
            ))}
          </div>
        </div>

        {/* Bet Controls */}
        <div className="space-y-6">
          {/* Bet Amount */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-gray-400">Bet Amount</p>
              <p className="font-bold text-white">{betAmount.toFixed(2)} TON</p>
            </div>
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setBetAmount(prev => Math.max(0.01, prev - 0.1))}
                className="p-3 bg-white/5 rounded-xl hover:bg-white/10 disabled:opacity-30"
                disabled={gameState === 'flying'}
              >
                -
              </motion.button>
              <div className="flex-1">
                <input
                  type="range"
                  min="0.01"
                  max="100"
                  step="0.1"
                  value={betAmount}
                  onChange={(e) => setBetAmount(parseFloat(e.target.value))}
                  disabled={gameState === 'flying'}
                  className="input-range"
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setBetAmount(prev => prev + 0.1)}
                className="p-3 bg-white/5 rounded-xl hover:bg-white/10 disabled:opacity-30"
                disabled={gameState === 'flying'}
              >
                +
              </motion.button>
            </div>
          </div>

          {/* Auto Cashout */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-gray-400">Auto Cashout</p>
              <p className="font-bold text-yellow-400">{autoCashout.toFixed(1)}x</p>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              step="0.5"
              value={autoCashout}
              onChange={(e) => setAutoCashout(parseFloat(e.target.value))}
              disabled={gameState === 'flying'}
              className="input-range"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4 mt-8">
          {gameState === 'waiting' && (
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setBetPlaced(!betPlaced)}
                className={`py-4 rounded-xl font-bold transition-all ${
                  betPlaced
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                    : 'bg-white/5 hover:bg-white/10 text-gray-300'
                }`}
              >
                {betPlaced ? 'BET PLACED ✓' : 'PLACE BET'}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={startGame}
                disabled={gameState !== 'waiting'}
                className="py-4 rounded-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 text-white disabled:opacity-50"
              >
                LAUNCH ROCKET
              </motion.button>
            </div>
          )}

          {gameState === 'flying' && betPlaced && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={cashOut}
              className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 text-white text-lg animate-pulse"
            >
              CASH OUT {(betAmount * multiplier).toFixed(2)} TON
            </motion.button>
          )}

          {gameState === 'flying' && !betPlaced && (
            <div className="text-center py-4 bg-black/30 rounded-xl">
              <p className="text-gray-400">Watching the flight...</p>
              <p className="text-sm text-gray-500 mt-1">Place a bet next round!</p>
            </div>
          )}

          {(gameState === 'crashed' || gameState === 'cashed') && (
            <div className="text-center py-4 bg-black/30 rounded-xl">
              <p className="text-gray-400">Next round starting in 3 seconds...</p>
            </div>
          )}
        </div>

        {/* Game Stats */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-xs text-gray-400">House Edge</p>
              <p className="font-bold text-white">3%</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-400">Max Payout</p>
              <p className="font-bold text-white">1000x</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-400">RTP</p>
              <p className="font-bold text-white">97%</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default CrashGame