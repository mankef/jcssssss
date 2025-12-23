import { useState, useEffect, useCallback } from 'react'
import { useTonConnectUI, useTonWallet } from '@tonconnect/ui-react'
import { motion, AnimatePresence } from 'framer-motion'
import MatrixRain from './components/MatrixRain'
import FrogDealer from './components/FrogDealer'
import LotteryCountdown from './components/LotteryCountdown'
import LoyaltyCard from './components/LoyaltyCard'
import UserStats from './components/UserStats'
import Leaderboard from './components/Leaderboard'
import DailyReward from './components/DailyReward'
import DepositModal from './components/DepositModal'
import WithdrawModal from './components/WithdrawModal'
import LocalDBAdmin from './components/LocalDBAdmin'
import SlotsGame from './games/SlotsGame'
import RouletteGame from './games/RouletteGame'
import CrashGame from './games/CrashGame'

function App() {
  const [tonConnectUI] = useTonConnectUI()
  const wallet = useTonWallet()
  const [activeGame, setActiveGame] = useState(null)
  const [balance, setBalance] = useState(250.75)
  const [potSize, setPotSize] = useState(1337)
  const [showLoyalty, setShowLoyalty] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [showDeposit, setShowDeposit] = useState(false)
  const [showWithdraw, setShowWithdraw] = useState(false)
  const [showLocalDBAdmin, setShowLocalDBAdmin] = useState(false)
  const [userStats, setUserStats] = useState({
    totalWagered: 1250.50,
    totalWins: 875.25,
    gamesPlayed: 42,
    luckyStreak: 3
  })
  const [notifications, setNotifications] = useState([
    { id: 1, text: "🎉 New jackpot record!", time: "2 min ago" },
    { id: 2, text: "🔥 Hot streak bonus activated!", time: "10 min ago" }
  ])
  const [transactions, setTransactions] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  // Telegram WebApp integration
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp
      tg.ready()
      tg.expand()
      tg.setBackgroundColor('#0d0d0d')
      tg.setHeaderColor('#0d0d0d')
    }
  }, [])

  // Fetch pot size from API
  useEffect(() => {
    const fetchPot = async () => {
      try {
        const res = await fetch('https://notaryton-bot.onrender.com/api/v1/lottery/pot')
        if (!res.ok) throw new Error('Failed to fetch pot')
        const data = await res.json()
        if (data.pot_stars) setPotSize(data.pot_stars)
      } catch (e) {
        console.log('Using mock pot size:', e.message)
      }
    }
    fetchPot()
    const interval = setInterval(fetchPot, 30000)
    return () => clearInterval(interval)
  }, [])

  // Load transactions from localStorage
  useEffect(() => {
    try {
      const savedTransactions = localStorage.getItem('cryptobot_transactions')
      if (savedTransactions) {
        setTransactions(JSON.parse(savedTransactions))
      }
    } catch (error) {
      console.error('Error loading transactions:', error)
    }
  }, [])

  const connectWallet = async () => {
    try {
      await tonConnectUI.openModal()
    } catch (e) {
      console.error('Wallet connect error:', e)
      addNotification('❌ Failed to connect wallet', 'just now')
    }
  }

  const addNotification = useCallback((text, time = 'just now') => {
    const newNotification = {
      id: Date.now(),
      text,
      time
    }
    setNotifications(prev => [newNotification, ...prev.slice(0, 4)])
  }, [])

  const handleBet = async (amount, gameType) => {
    if (amount > balance) {
      addNotification('❌ Insufficient balance!', 'just now')
      return false
    }

    setBalance(prev => prev - amount)
    setPotSize(prev => prev + Math.floor(amount * 0.2))
    setUserStats(prev => ({
      ...prev,
      totalWagered: prev.totalWagered + amount,
      gamesPlayed: prev.gamesPlayed + 1
    }))

    try {
      await fetch('https://notaryton-bot.onrender.com/api/v1/casino/bet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: wallet?.account?.address || 'guest',
          amount,
          game: gameType
        })
      })
    } catch (e) {
      console.log('Bet logged locally')
    }
    return true
  }

  const handleWin = useCallback((amount) => {
    setBalance(prev => prev + amount)
    setUserStats(prev => ({
      ...prev,
      totalWins: prev.totalWins + amount
    }))
    
    addNotification(`🎰 You won ${amount.toFixed(2)} TON!`)
  }, [addNotification])

  // CryptoBot deposit function
  const handleDeposit = async (amount, currency = 'TON') => {
    if (!wallet?.account?.address) {
      alert('Please connect wallet first')
      return null
    }

    if (amount <= 0) {
      alert('Please enter a valid amount')
      return null
    }

    setIsLoading(true)
    try {
      const response = await fetch('https://notaryton-bot.onrender.com/api/v1/cryptobot/create-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: wallet.account.address,
          amount: amount,
          currency: currency,
          description: `Deposit to MemeSeal Casino`
        })
      })

      if (!response.ok) throw new Error('Network response was not ok')
      
      const data = await response.json()
      
      if (data.success && data.invoice_url) {
        const newTransaction = {
          id: data.invoice_id || `inv_${Date.now()}`,
          type: 'deposit',
          amount: amount,
          currency: currency,
          status: 'pending',
          invoice_url: data.invoice_url,
          timestamp: new Date().toISOString()
        }
        
        const updatedTransactions = [newTransaction, ...transactions.slice(0, 9)]
        setTransactions(updatedTransactions)
        localStorage.setItem('cryptobot_transactions', JSON.stringify(updatedTransactions))
        
        window.open(data.invoice_url, '_blank', 'noopener,noreferrer')
        
        addNotification(`💳 Deposit invoice created for ${amount} ${currency}`)
        
        return data
      } else {
        throw new Error(data.error || 'Failed to create invoice')
      }
    } catch (error) {
      console.error('Deposit error:', error)
      addNotification('❌ Deposit failed. Please try again.', 'just now')
      return null
    } finally {
      setIsLoading(false)
    }
  }

  // CryptoBot withdraw function
  const handleWithdraw = async (amount, address, currency = 'TON') => {
    if (!wallet?.account?.address) {
      alert('Please connect wallet first')
      return null
    }

    if (amount > balance) {
      alert('Insufficient balance')
      return null
    }

    if (!address || address.trim() === '') {
      alert('Please enter a valid withdrawal address')
      return null
    }

    setIsLoading(true)
    try {
      const response = await fetch('https://notaryton-bot.onrender.com/api/v1/cryptobot/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: wallet.account.address,
          amount: amount,
          currency: currency,
          address: address.trim(),
          description: `Withdrawal from MemeSeal Casino`
        })
      })

      if (!response.ok) throw new Error('Network response was not ok')
      
      const data = await response.json()
      
      if (data.success) {
        setBalance(prev => prev - amount)
        
        const newTransaction = {
          id: data.withdrawal_id || `wd_${Date.now()}`,
          type: 'withdraw',
          amount: amount,
          currency: currency,
          status: 'pending',
          address: address.trim(),
          timestamp: new Date().toISOString()
        }
        
        const updatedTransactions = [newTransaction, ...transactions.slice(0, 9)]
        setTransactions(updatedTransactions)
        localStorage.setItem('cryptobot_transactions', JSON.stringify(updatedTransactions))
        
        addNotification(`📤 Withdrawal of ${amount} ${currency} initiated`)
        
        return data
      } else {
        throw new Error(data.error || 'Withdrawal failed')
      }
    } catch (error) {
      console.error('Withdraw error:', error)
      alert(`Withdrawal failed: ${error.message}`)
      return null
    } finally {
      setIsLoading(false)
    }
  }

  // Check transaction status
  const checkTransactionStatus = async (transactionId) => {
    try {
      const response = await fetch(`https://notaryton-bot.onrender.com/api/v1/cryptobot/check-status/${transactionId}`)
      if (!response.ok) throw new Error('Failed to check status')
      
      const data = await response.json()
      
      if (data.status === 'paid' || data.status === 'completed') {
        const transaction = transactions.find(t => t.id === transactionId)
        if (transaction && transaction.type === 'deposit') {
          setBalance(prev => prev + transaction.amount)
          
          const updatedTransactions = transactions.map(t => 
            t.id === transactionId ? { ...t, status: 'completed' } : t
          )
          setTransactions(updatedTransactions)
          localStorage.setItem('cryptobot_transactions', JSON.stringify(updatedTransactions))
          
          addNotification(`✅ Deposit of ${transaction.amount} ${transaction.currency} confirmed!`)
        }
      }
      
      return data
    } catch (error) {
      console.error('Status check error:', error)
      return { status: 'unknown' }
    }
  }

  // Functions for LocalDBAdmin
  const updateBalance = (newBalance) => {
    setBalance(newBalance)
  }

  const updateStats = (newStats) => {
    setUserStats(newStats)
  }

  const updatePot = (newPot) => {
    setPotSize(newPot)
  }

  const games = [
    { 
      id: 'slots', 
      name: 'POLITICIAN SLOTS', 
      icon: '🎰', 
      component: SlotsGame,
      color: 'from-purple-600 to-pink-600',
      description: 'Classic slots with political twist'
    },
    { 
      id: 'roulette', 
      name: 'ELECTION ROULETTE', 
      icon: '🎯', 
      component: RouletteGame,
      color: 'from-blue-600 to-cyan-600',
      description: 'Spin the wheel of fate'
    },
    { 
      id: 'crash', 
      name: 'FROG ROCKET', 
      icon: '🚀', 
      component: CrashGame,
      color: 'from-green-600 to-emerald-600',
      description: 'Ride the rocket to the moon'
    },
  ]

  const ActiveGameComponent = activeGame ? games.find(g => g.id === activeGame)?.component : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 relative overflow-hidden">
      <MatrixRain intensity="high" />
      
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-green-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 p-4 max-w-lg mx-auto">
        {/* Header with gradient */}
        <motion.header 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8 pt-4"
        >
          <div className="inline-block relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg blur opacity-30 animate-pulse"></div>
            <h1 className="relative font-casino text-4xl md:text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent tracking-wider">
              MEMESEAL
            </h1>
          </div>
          <p className="text-lg bg-gradient-to-r from-cyan-400 to-green-400 bg-clip-text text-transparent font-casino mt-2">
            POLITICAL DEGEN CASINO
          </p>
          <div className="mt-4">
            <FrogDealer />
          </div>
        </motion.header>

        {/* Stats bar */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="grid grid-cols-2 gap-3 mb-6"
        >
          <div className="glass-card p-3 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">TOTAL POT</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl">⭐</span>
                  <p className="text-xl font-bold text-white">{potSize.toLocaleString()}</p>
                </div>
              </div>
              <span className="text-2xl">🔥</span>
            </div>
          </div>

          <div className="glass-card p-3 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">PLAYERS ONLINE</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl">👥</span>
                  <p className="text-xl font-bold text-white">1,234</p>
                </div>
              </div>
              <div className="flex space-x-1">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-2 h-2 bg-green-500 rounded-full animate-pulse" 
                    style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Lottery Countdown */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <LotteryCountdown />
        </motion.div>

        {/* Wallet and Actions */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap gap-3 mb-6"
        >
          {wallet ? (
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="flex-1 min-w-[200px] glass-card p-4 rounded-xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg">
                    <span className="text-xl">👛</span>
                  </div>
                  <div>
                    <p className="text-xs text-gray-300">CONNECTED</p>
                    <p className="text-sm font-mono truncate max-w-[120px]">
                      {wallet.account.address.slice(0, 6)}...{wallet.account.address.slice(-4)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">BALANCE</p>
                  <p className="text-lg font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
                    {balance.toFixed(2)} TON
                  </p>
                </div>
              </div>
              
              {/* Deposit/Withdraw buttons */}
              <div className="flex gap-2 mt-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowDeposit(true)}
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-2 rounded-lg font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? '...' : '💳 DEPOSIT'}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowWithdraw(true)}
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-2 rounded-lg font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? '...' : '📤 WITHDRAW'}
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={connectWallet}
              disabled={isLoading}
              className="flex-1 btn-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-xl">👛</span>
              {isLoading ? 'CONNECTING...' : 'CONNECT TON WALLET'}
            </motion.button>
          )}

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowLoyalty(!showLoyalty)}
              disabled={isLoading}
              className="btn-secondary text-white px-4 py-3 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-xl">🏆</span>
              REWARDS
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowLeaderboard(!showLeaderboard)}
              disabled={isLoading}
              className="bg-gradient-to-r from-yellow-600 to-orange-500 text-white px-4 py-3 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-xl">🏅</span>
              TOP
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowLocalDBAdmin(true)}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-3 rounded-xl font-bold flex items-center gap-2"
            >
              <span className="text-xl">🛠️</span>
              АДМИН БД
            </motion.button>
          </div>
        </motion.div>

        {/* Daily Reward Popup */}
        <DailyReward onClaim={(amount) => setBalance(prev => prev + amount)} />

        {/* Modals */}
        <AnimatePresence>
          {showLoyalty && (
            <LoyaltyCard
              onClose={() => setShowLoyalty(false)}
              onCredit={handleWin}
              userStats={userStats}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showLeaderboard && (
            <Leaderboard onClose={() => setShowLeaderboard(false)} />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showDeposit && (
            <DepositModal
              onClose={() => setShowDeposit(false)}
              onDeposit={handleDeposit}
              walletAddress={wallet?.account?.address}
              transactions={transactions.filter(t => t.type === 'deposit')}
              onCheckStatus={checkTransactionStatus}
              isLoading={isLoading}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showWithdraw && (
            <WithdrawModal
              onClose={() => setShowWithdraw(false)}
              onWithdraw={handleWithdraw}
              walletAddress={wallet?.account?.address}
              balance={balance}
              transactions={transactions.filter(t => t.type === 'withdraw')}
              isLoading={isLoading}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showLocalDBAdmin && (
            <LocalDBAdmin
              isOpen={showLocalDBAdmin}
              onClose={() => setShowLocalDBAdmin(false)}
              userStats={userStats}
              potSize={potSize}
              notifications={notifications}
              transactions={transactions}
              balance={balance}
              onUpdateBalance={updateBalance}
              onUpdateStats={updateStats}
              onUpdatePot={updatePot}
            />
          )}
        </AnimatePresence>

        {/* Game Selection or Active Game */}
        <AnimatePresence mode="wait">
          {!activeGame ? (
            <motion.div
              key="game-selection"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="text-center mb-6">
                <h2 className="font-casino text-2xl bg-gradient-to-r from-cyan-400 to-green-400 bg-clip-text text-transparent mb-2">
                  SELECT YOUR GAME
                </h2>
                <p className="text-gray-400 text-sm">Choose your political adventure</p>
              </div>

              {games.map((game, index) => (
                <motion.button
                  key={game.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 10 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveGame(game.id)}
                  disabled={isLoading || !wallet}
                  className="w-full relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${game.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                  <div className="glass-card p-5 rounded-xl border border-white/10 backdrop-blur-sm group-hover:border-white/30 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-4xl group-hover:scale-110 transition-transform duration-300">
                          {game.icon}
                        </span>
                        <div className="text-left">
                          <h3 className="font-casino text-lg text-white">{game.name}</h3>
                          <p className="text-sm text-gray-400">{game.description}</p>
                        </div>
                      </div>
                      <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                        <span className="text-xl">⚡</span>
                      </div>
                    </div>
                  </div>
                </motion.button>
              ))}

              {/* User Stats */}
              <UserStats stats={userStats} />
            </motion.div>
          ) : (
            <motion.div
              key="active-game"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveGame(null)}
                disabled={isLoading}
                className="mb-6 flex items-center gap-2 text-gray-300 hover:text-white transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20">
                  ←
                </div>
                BACK TO LOBBY
              </motion.button>
              
              {ActiveGameComponent && (
                <ActiveGameComponent
                  balance={balance}
                  setBalance={setBalance}
                  onBet={handleBet}
                  onWin={handleWin}
                  wallet={wallet}
                  isLoading={isLoading}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recent Transactions */}
        {transactions.length > 0 && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mt-6 glass-card p-4 rounded-xl"
          >
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <span>📊</span> Recent Transactions
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {transactions.slice(0, 3).map((tx) => (
                <div key={tx.id} className="flex justify-between items-center p-2 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className={tx.type === 'deposit' ? 'text-green-400' : 'text-blue-400'}>
                      {tx.type === 'deposit' ? '⬇️' : '⬆️'}
                    </span>
                    <div>
                      <p className="text-sm font-medium">
                        {tx.type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(tx.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${tx.type === 'deposit' ? 'text-green-400' : 'text-blue-400'}`}>
                      {tx.type === 'deposit' ? '+' : '-'}{tx.amount} {tx.currency}
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      tx.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                      tx.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Notifications */}
        {notifications.length > 0 && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mt-6 space-y-2"
          >
            {notifications.slice(0, 2).map(notif => (
              <div key={notif.id} className="bg-gradient-to-r from-gray-900/80 to-black/80 backdrop-blur-sm border border-white/10 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-300">{notif.text}</span>
                  <span className="text-xs text-gray-500">{notif.time}</span>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              disabled={isLoading}
              className="btn-secondary text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-xl">⭐</span>
              BUY WITH STARS
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              disabled={isLoading}
              className="btn-primary text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-xl">⚡</span>
              FAST DEPOSIT
            </motion.button>
          </div>

          <p className="text-center text-xs text-gray-500">
            20% of all bets feed the lottery pot • {potSize.toLocaleString()} STARS in jackpot
          </p>
        </motion.div>

        {/* Footer */}
        <motion.footer 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center space-y-2"
        >
          <div className="flex justify-center gap-6 text-xs text-gray-500">
            <a href="#" className="hover:text-gray-300 transition-colors">Terms</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Privacy</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Support</a>
            <a href="#" className="hover:text-gray-300 transition-colors">FAQ</a>
          </div>
          <p className="text-xs text-gray-600">
            POWERED BY MEMESEAL x TON • Provably Fair • Gamble Responsibly
          </p>
          <p className="text-xs text-gray-700">
            Payments processed via CryptoBot • 20% of all bets feed the lottery pot
          </p>
          <p className="text-xs text-gray-800">
            LocalDB Admin v1.0 • Все данные хранятся локально
          </p>
        </motion.footer>
      </div>
    </div>
  )
}

export default App