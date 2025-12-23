import { useState } from 'react'
import { motion } from 'framer-motion'

const DepositModal = ({ onClose, onDeposit, walletAddress, transactions, onCheckStatus }) => {
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('TON')
  const [loading, setLoading] = useState(false)

  const currencies = [
    { symbol: 'TON', name: 'Toncoin', icon: '⚡' },
    { symbol: 'USDT', name: 'Tether', icon: '💵' },
    { symbol: 'BTC', name: 'Bitcoin', icon: '₿' },
    { symbol: 'ETH', name: 'Ethereum', icon: 'Ξ' },
  ]

  const presetAmounts = [10, 25, 50, 100, 250]

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!amount || amount <= 0) return

    setLoading(true)
    try {
      const result = await onDeposit(parseFloat(amount), currency)
      if (result) {
        setTimeout(() => {
          setAmount('')
        }, 1000)
      }
    } catch (error) {
      console.error('Deposit failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckStatus = async (transactionId) => {
    await onCheckStatus(transactionId)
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
          <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
            💳 Deposit Funds
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            ✕
          </button>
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
                      ? 'border-green-500 bg-green-500/10'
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
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Amount to Deposit
            </label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="input-field text-2xl font-bold text-center"
                step="0.01"
                min="0.01"
                required
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                {currency}
              </div>
            </div>
            
            {/* Quick Amounts */}
            <div className="flex flex-wrap gap-2 mt-3">
              {presetAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset.toString())}
                  className="px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                >
                  {preset} {currency}
                </button>
              ))}
            </div>
          </div>

          {/* Wallet Info */}
          <div className="mb-6 p-4 bg-white/5 rounded-lg">
            <p className="text-sm text-gray-400 mb-1">Your Wallet Address</p>
            <p className="font-mono text-sm break-all">
              {walletAddress || 'Not connected'}
            </p>
          </div>

          {/* Instructions */}
          <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <p className="text-sm text-blue-300">
              💡 After clicking "Create Invoice", you'll be redirected to CryptoBot to complete the payment.
              Return here and check status after payment.
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !amount || !walletAddress}
            className="w-full btn-primary py-4 rounded-xl font-bold text-lg disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="spinner"></div>
                Creating Invoice...
              </div>
            ) : (
              `CREATE ${currency} INVOICE`
            )}
          </button>
        </form>

        {/* Recent Deposits */}
        {transactions && transactions.length > 0 && (
          <div className="mt-6 pt-6 border-t border-white/10">
            <h3 className="font-bold text-lg mb-3">Recent Deposits</h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500/20 rounded-lg">
                      <span>💳</span>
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
                    {tx.status === 'pending' && (
                      <button
                        onClick={() => handleCheckStatus(tx.id)}
                        className="block text-xs mt-1 text-blue-400 hover:text-blue-300"
                      >
                        Check Status
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default DepositModal