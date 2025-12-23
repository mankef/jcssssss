import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const DailyReward = ({ onClaim }) => {
  const [show, setShow] = useState(false)
  const [claimed, setClaimed] = useState(false)
  const [streak, setStreak] = useState(3)
  const [rewardAmount, setRewardAmount] = useState(1.25)

  useEffect(() => {
    // Check if daily reward was already claimed today
    const lastClaim = localStorage.getItem('dailyRewardClaimed')
    const today = new Date().toDateString()
    const savedStreak = localStorage.getItem('dailyStreak') || 0
    
    if (lastClaim !== today) {
      const timer = setTimeout(() => {
        setShow(true)
      }, 2000)
      
      setStreak(parseInt(savedStreak))
      setRewardAmount(0.5 + Math.min(parseInt(savedStreak), 7) * 0.25)
      
      return () => clearTimeout(timer)
    }
  }, [])

  const handleClaim = () => {
    const reward = rewardAmount
    if (onClaim) onClaim(reward)
    setClaimed(true)
    
    // Update streak
    const lastClaim = localStorage.getItem('dailyRewardClaimed')
    const yesterday = new Date(Date.now() - 86400000).toDateString()
    let currentStreak = parseInt(localStorage.getItem('dailyStreak') || 0)
    
    if (lastClaim === yesterday) {
      currentStreak += 1
    } else {
      currentStreak = 1
    }
    
    localStorage.setItem('dailyRewardClaimed', new Date().toDateString())
    localStorage.setItem('dailyStreak', currentStreak)
    
    setTimeout(() => {
      setShow(false)
    }, 3000)
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-24 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md px-4"
        >
          <div className="bg-gradient-to-r from-purple-600/90 to-pink-600/90 backdrop-blur-sm rounded-2xl border border-white/20 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-xl">
                  <span className="text-3xl">🎁</span>
                </div>
                <div>
                  <h3 className="font-casino text-xl text-white">DAILY REWARD</h3>
                  <p className="text-sm text-gray-200">Day {streak + 1} streak!</p>
                </div>
              </div>
              <button
                onClick={() => setShow(false)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <span className="text-xl text-white">×</span>
              </button>
            </div>
            
            {!claimed ? (
              <div>
                {/* Reward Amount */}
                <div className="text-center mb-6">
                  <p className="text-gray-200 mb-2">Claim your daily reward!</p>
                  <div className="relative inline-block">
                    <div className="absolute -inset-1 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full blur opacity-50"></div>
                    <div className="relative bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold text-3xl py-4 px-8 rounded-full">
                      {rewardAmount.toFixed(2)} TON
                    </div>
                  </div>
                </div>
                
                {/* Streak Indicator */}
                <div className="mb-6">
                  <div className="flex justify-between text-sm text-gray-200 mb-2">
                    <span>Daily Streak</span>
                    <span>{streak} days</span>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(7)].map((_, i) => (
                      <div
                        key={i}
                        className={`flex-1 h-2 rounded-full ${
                          i < streak
                            ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                            : i === streak
                            ? 'bg-white/30'
                            : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-xs text-gray-300 mt-1">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                      <span key={day} className={i === streak ? 'font-bold text-yellow-300' : ''}>
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
                
                {/* Claim Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleClaim}
                  className="w-full py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold rounded-xl shadow-lg text-lg"
                >
                  🎁 CLAIM DAILY REWARD
                </motion.button>
                
                <p className="text-center text-xs text-gray-200 mt-3">
                  Come back tomorrow for {(rewardAmount + 0.25).toFixed(2)} TON!
                </p>
              </div>
            ) : (
              <div className="text-center py-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-block mb-4"
                >
                  <span className="text-5xl">🎉</span>
                </motion.div>
                <p className="text-green-300 font-bold text-xl mb-2">REWARD CLAIMED!</p>
                <p className="text-lg font-bold text-white mb-1">+{rewardAmount.toFixed(2)} TON</p>
                <p className="text-gray-200 text-sm">Streak: {streak + 1} days</p>
                <p className="text-gray-300 text-xs mt-2">Come back tomorrow for more!</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default DailyReward