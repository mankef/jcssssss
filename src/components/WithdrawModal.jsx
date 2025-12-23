import { useState } from 'react'
import { motion } from 'framer-motion'

const WithdrawModal = ({ onClose, onWithdraw, walletAddress, balance, transactions }) => {
  const [amount, setAmount] = useState('')
  const [address, setAddress] = useState(walletAddress || '')
  const [currency, setCurrency] = useState('TON')
  const [loading, setLoading] = useState(false)

  const currencies = [
    { symbol: 'TON', name: 'Toncoin', icon: '⚡' },
    { symbol: 'USDT', name: 'Tether', icon: '💵' },
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!amount || amount <= 0) {
      alert('Please enter valid amount')
      return
    }

    if (parseFloat(amount) > balance) {
      alert('Amount exceeds available balance')
      return
    }

    if (!address) {
      alert('Please enter withdrawal address')
      return
    }

    setLoading(true)
    try {
      const result = await onWithdraw(parseFloat(amount), address, currency)
      if (result) {
        setTimeout(() => {
          setAmount('')
          onClose()
        }, 1500)
      }
    } catch (error) {
      console.error('Withdrawal failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMax = () => {
    setAmount((balance * 0.95).toFixed(2)) // Leave some for fees
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="modal-content max-w-md"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            📤 Withdraw Funds
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Balance Display */}
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-xl border border-blue-500/30">
          <p className="text-sm text-gray-300 mb-1">Available Balance</p>
          <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            {balance.toFixed(2)} TON
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Minimum withdrawal: 1 TON • Network fee: 0.1 TON
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Currency Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Select Currency
            </label>
            <div className="grid grid-cols-2 gap-2">
              {currencies.map((curr) => (
                <button
                  key={curr.symbol}
                  type="button"
                  onClick={() => setCurrency(curr.symbol)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    currency === curr.symbol
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{curr.icon}</span>
                    <div className="text-left">
                      <p className="font-bold">{curr.symbol}</p>
                      <p className="text-xs text-gray-400">{curr.name}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Amount Input */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-300">
                Withdrawal Amount
              </label>
              <button
                type="button"
                onClick={handleMax}
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                Use 95% Max
              </button>
            </div>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="input-field text-2xl font-bold text-center"
                step="0.01"
                min="1"
                max={balance}
                required
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                {currency}
              </div>
            </div>
            
            {/* Amount Slider */}
            <input
              type="range"
              min="1"
              max={balance}
              value={amount || 0}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full mt-4 input-range"
            />
            
            <div className="flex justify-between text-xs text-gray-400 mt-2">
              <span>1 {currency}</span>
              <span>{(balance / 2).toFixed(1)} {currency}</span>
              <span>{balance.toFixed(0)} {currency}</span>
            </div>
          </div>

          {/* Address Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Withdrawal Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="EQCD... or 0x..."
              className="input-field font-mono"
              required
            />
            <p className="text-xs text-gray-400 mt-2">
              Ensure this is a valid {currency} address. Withdrawals are irreversible.
            </p>
          </div>

          {/* Fee Calculation */}
          <div className="mb-6 p-4 bg-white/5 rounded-lg">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Amount:</span>
                <span className="font-bold">{amount || '0.00'} {currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Network Fee:</span>
                <span className="text-yellow-400">~0.1 {currency}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="text-gray-400">You'll Receive:</span>
                <span className="text-green-400 font-bold">
                  {(amount ? (parseFloat(amount) - 0.1).toFixed(2) : '0.00')} {currency}
                </span>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !amount || parseFloat(amount) < 1 || parseFloat(amount) > balance}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-4 rounded-xl font-bold text-lg disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="spinner"></div>
                Processing Withdrawal...
              </div>
            ) : (
              `WITHDRAW ${currency}`
            )}
          </button>
        </form>

        {/* Recent Withdrawals */}
        {transactions && transactions.length > 0 && (
          <div className="mt-6 pt-6 border-t border-white/10">
            <h3 className="font-bold text-lg mb-3">Recent Withdrawals</h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {transactions.slice(0, 3).map((tx) => (
                <div key={tx.id} className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                      <span>📤</span>
                    </div>
                    <div>
                      <p className="font-medium">{tx.amount} {tx.currency}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(tx.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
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
          </div>
        )}

        {/* Security Warning */}
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-xs text-red-300 text-center">
            ⚠️ Withdrawals take 5-30 minutes to process. Never share your private keys!
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default WithdrawModal