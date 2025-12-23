import { motion } from 'framer-motion'

const Leaderboard = ({ onClose }) => {
  const players = [
    { rank: 1, address: "0x1234...5678", wins: "1,234.56", avatar: "👑", level: "Legend" },
    { rank: 2, address: "0x8765...4321", wins: "987.65", avatar: "🥈", level: "Master" },
    { rank: 3, address: "0xabcd...efgh", wins: "876.54", avatar: "🥉", level: "Expert" },
    { rank: 4, address: "0xdcba...hgef", wins: "765.43", avatar: "💎", level: "Pro" },
    { rank: 5, address: "0x1111...2222", wins: "654.32", avatar: "⭐", level: "Veteran" },
    { rank: 6, address: "0x3333...4444", wins: "543.21", avatar: "⚡", level: "Advanced" },
    { rank: 7, address: "0x5555...6666", wins: "432.10", avatar: "🎯", level: "Intermediate" },
    { rank: 8, address: "0x7777...8888", wins: "321.09", avatar: "🐸", level: "Beginner" },
  ]

  return (
    <div className="modal-overlay">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="modal-content"
      >
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-casino gradient-text-green">LEADERBOARD</h2>
            <p className="text-sm text-gray-400 mt-1">Top players this week</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl bg-white/5 p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            ×
          </button>
        </div>
        
        {/* Time Filters */}
        <div className="flex gap-2 mb-6">
          {['Today', 'Week', 'Month', 'All Time'].map((period) => (
            <button
              key={period}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                period === 'Week' 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                  : 'bg-white/5 hover:bg-white/10 text-gray-300'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
        
        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {players.map((player, index) => (
            <motion.div
              key={player.rank}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center justify-between p-4 rounded-xl transition-all ${
                player.rank <= 3
                  ? 'bg-gradient-to-r from-yellow-900/20 to-orange-900/10 border border-yellow-500/20'
                  : 'bg-white/5 hover:bg-white/10 border border-white/5'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="text-3xl">{player.avatar}</div>
                  {player.rank <= 3 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-xs font-bold">
                      #{player.rank}
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${
                      player.rank === 1 ? 'text-yellow-400' :
                      player.rank === 2 ? 'text-gray-300' :
                      player.rank === 3 ? 'text-amber-600' : 'text-white'
                    }`}>
                      #{player.rank}
                    </span>
                    <span className="text-sm font-mono text-gray-300">{player.address}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-1 bg-white/10 rounded-full">{player.level}</span>
                    <span className="text-xs text-gray-400">Level {player.rank * 10}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg gradient-text-green">{player.wins} TON</p>
                <p className="text-xs text-gray-400">Total Wins</p>
                <div className="flex items-center justify-end gap-1 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-1 h-4 rounded-full ${
                        i < Math.min(player.rank, 5) 
                          ? 'bg-gradient-to-b from-green-400 to-emerald-600' 
                          : 'bg-gray-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Your Stats */}
        <div className="mt-6 p-4 bg-gradient-to-r from-gray-900/50 to-black/50 rounded-xl border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Your Position</p>
              <p className="text-xl font-bold text-white">#42</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Your Wins</p>
              <p className="text-xl font-bold gradient-text-green">123.45 TON</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Level</p>
              <p className="text-xl font-bold text-blue-400">15</p>
            </div>
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Progress to next level</span>
              <span>65%</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-green-500 to-cyan-500"
                style={{ width: '65%' }}
              />
            </div>
          </div>
        </div>
        
        <div className="mt-6 text-center text-gray-500 text-sm">
          <p>🏆 Top 3 get bonus rewards every Sunday</p>
          <p className="mt-1">📊 Updated every 5 minutes</p>
        </div>
      </motion.div>
    </div>
  )
}

export default Leaderboard