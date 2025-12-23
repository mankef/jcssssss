import { motion } from 'framer-motion'

const UserStats = ({ stats }) => {
  const progress = (stats.totalWins / Math.max(stats.totalWagered, 1)) * 100
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 rounded-2xl"
    >
      <h3 className="font-casino text-xl mb-6 flex items-center gap-3 text-white">
        <span className="text-2xl">📊</span>
        YOUR STATS
      </h3>
      
      {/* Main Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-gray-900/50 to-black/50 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">💰</span>
            <p className="text-xs text-gray-400">Total Wagered</p>
          </div>
          <p className="text-2xl font-bold text-white">{stats.totalWagered.toFixed(2)} TON</p>
        </div>
        
        <div className="bg-gradient-to-br from-gray-900/50 to-black/50 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🏆</span>
            <p className="text-xs text-gray-400">Total Wins</p>
          </div>
          <p className="text-2xl font-bold gradient-text-green">{stats.totalWins.toFixed(2)} TON</p>
        </div>
        
        <div className="bg-gradient-to-br from-gray-900/50 to-black/50 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🎮</span>
            <p className="text-xs text-gray-400">Games Played</p>
          </div>
          <p className="text-2xl font-bold text-white">{stats.gamesPlayed}</p>
        </div>
        
        <div className="bg-gradient-to-br from-gray-900/50 to-black/50 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex space-x-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`w-2 h-2 rounded-full ${
                  i <= stats.luckyStreak ? 'bg-green-500' : 'bg-gray-600'
                }`} />
              ))}
            </div>
            <p className="text-xs text-gray-400">Lucky Streak</p>
          </div>
          <p className="text-2xl font-bold text-yellow-400">{stats.luckyStreak} wins</p>
        </div>
      </div>
      
      {/* Progress Bars */}
      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm text-gray-400 mb-1">
            <span>Win Rate</span>
            <span>{progress.toFixed(1)}%</span>
          </div>
          <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-green-500 to-cyan-500 transition-all duration-1000"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between text-sm text-gray-400 mb-1">
            <span>Player Level</span>
            <span>15</span>
          </div>
          <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
              style={{ width: '65%' }}
            />
          </div>
        </div>
      </div>
      
      {/* Additional Stats */}
      <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-white/10">
        <div className="text-center">
          <p className="text-xs text-gray-400">Avg. Bet</p>
          <p className="font-bold text-white">{(stats.totalWagered / Math.max(stats.gamesPlayed, 1)).toFixed(2)} TON</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400">Biggest Win</p>
          <p className="font-bold gradient-text-green">250.00 TON</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400">Best Multiplier</p>
          <p className="font-bold text-yellow-400">12.5x</p>
        </div>
      </div>
      
      {/* Achievements */}
      <div className="mt-6">
        <p className="text-sm text-gray-400 mb-3">Achievements</p>
        <div className="flex gap-2">
          {['🏆', '⭐', '🎯', '⚡', '💎', '👑'].map((achievement, i) => (
            <div
              key={i}
              className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
              title={['First Win', 'Hot Streak', 'Perfect Game', 'Speed Demon', 'High Roller', 'King of Casino'][i]}
            >
              <span className="text-xl">{achievement}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export default UserStats