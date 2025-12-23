import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

const LocalDBAdmin = ({ 
  isOpen, 
  onClose, 
  userStats, 
  potSize, 
  notifications, 
  transactions,
  balance,
  onUpdateBalance,
  onUpdateStats,
  onUpdatePot
}) => {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isLoading, setIsLoading] = useState(false)
  const [adminPassword, setAdminPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [dbData, setDbData] = useState({
    promoCodes: [],
    gameSettings: {},
    systemSettings: {},
    analytics: {},
    users: []
  })

  // Загрузка данных из LocalStorage
  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadDatabase()
    }
  }, [isOpen, isAuthenticated])

  // Проверка пароля администратора (зашит в коде, для демо)
  const ADMIN_PASSWORD = 'memeadmin2024'

  const handleLogin = () => {
    if (adminPassword === ADMIN_PASSWORD) {
      setIsAuthenticated(true)
      setAdminPassword('')
    } else {
      alert('Неверный пароль администратора')
    }
  }

  // Загрузка базы данных из LocalStorage
  const loadDatabase = () => {
    try {
      const savedDbData = localStorage.getItem('casino_db_data')
      if (savedDbData) {
        setDbData(JSON.parse(savedDbData))
      } else {
        // Инициализация начальных данных
        const initialData = {
          promoCodes: [
            { id: 1, code: 'WELCOME100', discount: '100%', uses: 0, maxUses: 100, active: true, description: 'Welcome bonus 100%' },
            { id: 2, code: 'FROG20', discount: '20%', uses: 0, maxUses: 500, active: true, description: '20% discount on slots' },
            { id: 3, code: 'VIP50', discount: '50%', uses: 0, maxUses: 50, active: true, description: 'VIP players only' }
          ],
          gameSettings: {
            slots: { houseEdge: 5, minBet: 1, maxBet: 1000, active: true, name: 'Politician Slots' },
            roulette: { houseEdge: 2.7, minBet: 0.5, maxBet: 500, active: true, name: 'Election Roulette' },
            crash: { houseEdge: 3, minBet: 0.1, maxBet: 250, active: true, name: 'Frog Rocket' }
          },
          systemSettings: {
            maintenanceMode: false,
            depositFee: 0,
            withdrawalFee: 0.1,
            lotteryPercentage: 20,
            minWithdrawal: 1,
            maxWithdrawal: 10000
          },
          analytics: {
            totalDeposits: 12560.50,
            totalWithdrawals: 8560.25,
            totalUsers: 1247,
            dailyRevenue: 4250.75,
            peakHour: '20:00-22:00'
          },
          users: []
        }
        setDbData(initialData)
        localStorage.setItem('casino_db_data', JSON.stringify(initialData))
      }
    } catch (error) {
      console.error('Ошибка загрузки базы данных:', error)
    }
  }

  // Сохранение базы данных в LocalStorage
  const saveDatabase = () => {
    try {
      localStorage.setItem('casino_db_data', JSON.stringify(dbData))
      alert('База данных сохранена успешно!')
    } catch (error) {
      console.error('Ошибка сохранения базы данных:', error)
    }
  }

  // Создание резервной копии
  const createBackup = () => {
    try {
      const backupData = {
        ...dbData,
        timestamp: new Date().toISOString(),
        version: '1.0'
      }
      
      const dataStr = JSON.stringify(backupData, null, 2)
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
      
      const exportFileDefaultName = `casino_backup_${new Date().toISOString().split('T')[0]}.json`
      
      const linkElement = document.createElement('a')
      linkElement.setAttribute('href', dataUri)
      linkElement.setAttribute('download', exportFileDefaultName)
      linkElement.click()
      
      alert('Резервная копия создана и скачана!')
    } catch (error) {
      console.error('Ошибка создания резервной копии:', error)
    }
  }

  // Восстановление из резервной копии
  const restoreBackup = (event) => {
    const file = event.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target.result)
        setDbData(backupData)
        localStorage.setItem('casino_db_data', JSON.stringify(backupData))
        alert('База данных восстановлена успешно!')
        
        // Обновление данных в реальном времени
        if (onUpdatePot && backupData.analytics) {
          onUpdatePot(backupData.analytics.totalDeposits || potSize)
        }
      } catch (error) {
        alert('Ошибка восстановления: неверный формат файла')
      }
    }
    reader.readAsText(file)
  }

  // Управление промокодами
  const [newPromoCode, setNewPromoCode] = useState({
    code: '',
    discount: '',
    maxUses: '',
    description: '',
    active: true
  })

  const addPromoCode = () => {
    if (!newPromoCode.code || !newPromoCode.discount || !newPromoCode.maxUses) {
      alert('Заполните обязательные поля: код, скидка и максимальное использование')
      return
    }

    const newCode = {
      id: Date.now(),
      code: newPromoCode.code.toUpperCase(),
      discount: newPromoCode.discount,
      description: newPromoCode.description,
      uses: 0,
      maxUses: parseInt(newPromoCode.maxUses),
      active: newPromoCode.active,
      createdAt: new Date().toISOString()
    }

    const updatedPromoCodes = [...dbData.promoCodes, newCode]
    setDbData(prev => ({ ...prev, promoCodes: updatedPromoCodes }))
    setNewPromoCode({ code: '', discount: '', maxUses: '', description: '', active: true })
  }

  const togglePromoCode = (id) => {
    const updatedPromoCodes = dbData.promoCodes.map(code => 
      code.id === id ? { ...code, active: !code.active } : code
    )
    setDbData(prev => ({ ...prev, promoCodes: updatedPromoCodes }))
  }

  const deletePromoCode = (id) => {
    if (confirm('Удалить этот промокод?')) {
      const updatedPromoCodes = dbData.promoCodes.filter(code => code.id !== id)
      setDbData(prev => ({ ...prev, promoCodes: updatedPromoCodes }))
    }
  }

  // Управление настройками игр
  const updateGameSetting = (game, field, value) => {
    const updatedSettings = {
      ...dbData.gameSettings,
      [game]: {
        ...dbData.gameSettings[game],
        [field]: field === 'houseEdge' ? parseFloat(value) : 
                 field === 'minBet' || field === 'maxBet' ? parseFloat(value) :
                 value === 'true' ? true : value === 'false' ? false : value
      }
    }
    setDbData(prev => ({ ...prev, gameSettings: updatedSettings }))
  }

  // Управление системными настройками
  const updateSystemSetting = (field, value) => {
    const updatedSettings = {
      ...dbData.systemSettings,
      [field]: parseFloat(value) || value
    }
    setDbData(prev => ({ ...prev, systemSettings: updatedSettings }))
  }

  // Экспорт данных
  const exportData = (type) => {
    let data, filename, contentType
    
    switch(type) {
      case 'promocodes':
        data = dbData.promoCodes.map(code => 
          `${code.code},${code.discount},${code.description},${code.uses}/${code.maxUses},${code.active ? 'ACTIVE' : 'INACTIVE'}`
        ).join('\n')
        filename = `promocodes_${new Date().toISOString().split('T')[0]}.csv`
        contentType = 'text/csv'
        break
        
      case 'games':
        data = Object.entries(dbData.gameSettings).map(([game, settings]) => 
          `${game},${settings.houseEdge}%,${settings.minBet},${settings.maxBet},${settings.active ? 'ACTIVE' : 'INACTIVE'}`
        ).join('\n')
        filename = `games_settings_${new Date().toISOString().split('T')[0]}.csv`
        contentType = 'text/csv'
        break
        
      case 'all':
        data = JSON.stringify(dbData, null, 2)
        filename = `casino_db_${new Date().toISOString().split('T')[0]}.json`
        contentType = 'application/json'
        break
    }

    const blob = new Blob([data], { type: contentType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Очистка базы данных
  const clearDatabase = () => {
    if (confirm('ВНИМАНИЕ: Это удалит все данные! Продолжить?')) {
      localStorage.removeItem('casino_db_data')
      setDbData({
        promoCodes: [],
        gameSettings: {},
        systemSettings: {},
        analytics: {},
        users: []
      })
      alert('База данных очищена!')
    }
  }

  if (!isOpen) return null

  // Экран авторизации
  if (!isAuthenticated) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="modal-content max-w-md"
          onClick={e => e.stopPropagation()}
        >
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              🔐 Аутентификация администратора
            </h2>
            <p className="text-gray-400 mb-6">Введите пароль для доступа к панели управления</p>
            
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Пароль администратора"
              className="input-field mb-4 text-center"
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
            />
            
            <button
              onClick={handleLogin}
              className="w-full btn-primary py-3"
            >
              Войти
            </button>
            
            <p className="text-xs text-gray-500 mt-4">
              Демо-пароль: memeadmin2024
            </p>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="modal-content max-w-5xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              🗄️ LocalDB Admin Panel
            </h2>
            <p className="text-sm text-gray-400">
              Локальная база данных (LocalStorage) • Все данные хранятся в браузере
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Быстрые действия */}
        <div className="mb-6 grid grid-cols-4 gap-3">
          <button 
            onClick={saveDatabase}
            className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2 rounded-lg font-bold text-sm hover:opacity-90"
          >
            💾 Сохранить
          </button>
          <button 
            onClick={createBackup}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-2 rounded-lg font-bold text-sm hover:opacity-90"
          >
            📥 Экспорт
          </button>
          <label className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white py-2 rounded-lg font-bold text-sm hover:opacity-90 text-center cursor-pointer">
            📤 Импорт
            <input
              type="file"
              accept=".json"
              onChange={restoreBackup}
              className="hidden"
            />
          </label>
          <button 
            onClick={clearDatabase}
            className="bg-gradient-to-r from-red-600 to-pink-600 text-white py-2 rounded-lg font-bold text-sm hover:opacity-90"
          >
            🗑️ Очистить
          </button>
        </div>

        {/* Табы */}
        <div className="flex border-b border-white/10 mb-6 overflow-x-auto">
          {['dashboard', 'promocodes', 'games', 'settings', 'analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium capitalize whitespace-nowrap transition-colors ${
                activeTab === tab 
                  ? 'text-purple-400 border-b-2 border-purple-400' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab === 'dashboard' && '📊 Дашборд'}
              {tab === 'promocodes' && '🎫 Промокоды'}
              {tab === 'games' && '🎮 Игры'}
              {tab === 'settings' && '⚙️ Настройки'}
              {tab === 'analytics' && '📈 Аналитика'}
            </button>
          ))}
        </div>

        {/* Содержимое табов */}
        <div className="flex-1 overflow-y-auto pr-2">
          {/* Дашборд */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-card p-4 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">Промокоды</p>
                  <p className="text-2xl font-bold text-white">
                    {dbData.promoCodes?.length || 0}
                  </p>
                  <p className="text-xs text-green-400 mt-1">
                    Активных: {dbData.promoCodes?.filter(c => c.active).length || 0}
                  </p>
                </div>
                
                <div className="glass-card p-4 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">Игры</p>
                  <p className="text-2xl font-bold text-white">
                    {Object.keys(dbData.gameSettings || {}).length}
                  </p>
                  <p className="text-xs text-green-400 mt-1">
                    Активных: {Object.values(dbData.gameSettings || {}).filter(g => g.active).length}
                  </p>
                </div>
                
                <div className="glass-card p-4 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">Данные LocalStorage</p>
                  <p className="text-2xl font-bold text-white">
                    {Math.round(JSON.stringify(localStorage).length / 1024)} KB
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Обновлено: {new Date().toLocaleTimeString()}
                  </p>
                </div>
                
                <div className="glass-card p-4 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">Статус</p>
                  <p className="text-2xl font-bold text-green-400">✓ Активен</p>
                  <p className="text-xs text-gray-400 mt-1">
                    LocalStorage доступен
                  </p>
                </div>
              </div>

              {/* Живые данные */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-4 rounded-xl">
                  <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                    📊 Текущая статистика
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <span className="text-gray-300">Баланс пользователя</span>
                      <span className="font-bold text-green-400">{balance.toFixed(2)} TON</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <span className="text-gray-300">Джекпот</span>
                      <span className="font-bold text-yellow-400">{potSize.toLocaleString()} ⭐</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <span className="text-gray-300">Всего ставок</span>
                      <span className="font-bold text-blue-400">{userStats.gamesPlayed}</span>
                    </div>
                  </div>
                </div>

                <div className="glass-card p-4 rounded-xl">
                  <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                    🚀 Быстрые действия
                  </h3>
                  <div className="space-y-3">
                    <button
                      onClick={() => onUpdateBalance && onUpdateBalance(balance + 100)}
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-lg font-bold hover:opacity-90"
                    >
                      +100 TON к балансу
                    </button>
                    <button
                      onClick={() => onUpdatePot && onUpdatePot(potSize + 1000)}
                      className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 text-white py-3 rounded-lg font-bold hover:opacity-90"
                    >
                      +1000 ⭐ к джекпоту
                    </button>
                    <button
                      onClick={() => {
                        if (onUpdateStats) {
                          onUpdateStats({
                            ...userStats,
                            gamesPlayed: userStats.gamesPlayed + 1,
                            totalWagered: userStats.totalWagered + 10,
                            luckyStreak: userStats.luckyStreak + 1
                          })
                        }
                      }}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-bold hover:opacity-90"
                    >
                      Симулировать игру
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Промокоды */}
          {activeTab === 'promocodes' && (
            <div className="space-y-6">
              {/* Добавление промокода */}
              <div className="glass-card p-4 rounded-xl">
                <h3 className="font-bold text-lg mb-4">Добавить новый промокод</h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  <input
                    type="text"
                    placeholder="Код (например: WELCOME100)"
                    value={newPromoCode.code}
                    onChange={(e) => setNewPromoCode({...newPromoCode, code: e.target.value})}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Скидка (10% или 100%)"
                    value={newPromoCode.discount}
                    onChange={(e) => setNewPromoCode({...newPromoCode, discount: e.target.value})}
                    className="input-field"
                  />
                  <input
                    type="number"
                    placeholder="Макс. использований"
                    value={newPromoCode.maxUses}
                    onChange={(e) => setNewPromoCode({...newPromoCode, maxUses: e.target.value})}
                    className="input-field"
                    min="1"
                  />
                  <input
                    type="text"
                    placeholder="Описание"
                    value={newPromoCode.description}
                    onChange={(e) => setNewPromoCode({...newPromoCode, description: e.target.value})}
                    className="input-field"
                  />
                  <button
                    onClick={addPromoCode}
                    className="btn-primary"
                  >
                    Добавить
                  </button>
                </div>
              </div>

              {/* Список промокодов */}
              <div className="glass-card p-4 rounded-xl">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg">Список промокодов</h3>
                  <button 
                    onClick={() => exportData('promocodes')}
                    className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg transition-colors"
                  >
                    Экспорт CSV
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Код</th>
                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Скидка</th>
                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Использовано</th>
                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Статус</th>
                        <th className="text-left py-3 px-2 text-gray-400 font-medium">Действия</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dbData.promoCodes?.map((code) => (
                        <tr key={code.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="py-3 px-2">
                            <div>
                              <p className="font-mono font-bold">{code.code}</p>
                              <p className="text-xs text-gray-400">{code.description}</p>
                            </div>
                          </td>
                          <td className="py-3 px-2">
                            <span className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-3 py-1 rounded-full text-sm">
                              {code.discount}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            <div className="flex items-center gap-2">
                              <span>{code.uses}</span>
                              <span className="text-gray-400">/</span>
                              <span>{code.maxUses}</span>
                              <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-green-500 to-cyan-500 rounded-full"
                                  style={{ width: `${(code.uses / code.maxUses) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-2">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                              code.active 
                                ? 'bg-green-500/20 text-green-400' 
                                : 'bg-red-500/20 text-red-400'
                            }`}>
                              {code.active ? 'АКТИВЕН' : 'НЕАКТИВЕН'}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            <div className="flex gap-2">
                              <button
                                onClick={() => togglePromoCode(code.id)}
                                className={`px-3 py-1 rounded-lg text-sm ${
                                  code.active 
                                    ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' 
                                    : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                }`}
                              >
                                {code.active ? 'Выкл' : 'Вкл'}
                              </button>
                              <button
                                onClick={() => deletePromoCode(code.id)}
                                className="bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-1 rounded-lg text-sm"
                              >
                                Удалить
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Настройки игр */}
          {activeTab === 'games' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(dbData.gameSettings || {}).map(([game, settings]) => (
                  <div key={game} className="glass-card p-4 rounded-xl">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-lg">{settings.name || game}</h4>
                        <p className="text-sm text-gray-400">Доля казино: {settings.houseEdge}%</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.active}
                          onChange={(e) => updateGameSetting(game, 'active', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                      </label>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Мин. ставка (TON)</label>
                        <input
                          type="number"
                          value={settings.minBet}
                          onChange={(e) => updateGameSetting(game, 'minBet', e.target.value)}
                          className="input-field text-sm"
                          step="0.1"
                          min="0.1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Макс. ставка (TON)</label>
                        <input
                          type="number"
                          value={settings.maxBet}
                          onChange={(e) => updateGameSetting(game, 'maxBet', e.target.value)}
                          className="input-field text-sm"
                          step="0.1"
                          min="1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Доля казино (%)</label>
                        <input
                          type="range"
                          min="0.1"
                          max="10"
                          step="0.1"
                          value={settings.houseEdge}
                          onChange={(e) => updateGameSetting(game, 'houseEdge', e.target.value)}
                          className="w-full input-range"
                        />
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                          <span>0.1%</span>
                          <span className="font-bold">{settings.houseEdge}%</span>
                          <span>10%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="glass-card p-4 rounded-xl">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-lg">🎯 Быстрые действия</h4>
                  <button 
                    onClick={() => exportData('games')}
                    className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg transition-colors"
                  >
                    Экспорт настроек
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button 
                    onClick={() => {
                      Object.keys(dbData.gameSettings || {}).forEach(game => {
                        updateGameSetting(game, 'active', true)
                      })
                    }}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-lg font-bold text-sm hover:opacity-90"
                  >
                    Включить все игры
                  </button>
                  <button 
                    onClick={() => {
                      Object.keys(dbData.gameSettings || {}).forEach(game => {
                        updateGameSetting(game, 'active', false)
                      })
                    }}
                    className="bg-gradient-to-r from-red-600 to-pink-600 text-white py-3 rounded-lg font-bold text-sm hover:opacity-90"
                  >
                    Выключить все игры
                  </button>
                  <button 
                    onClick={() => exportData('all')}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 rounded-lg font-bold text-sm hover:opacity-90"
                  >
                    Полный экспорт
                  </button>
                  <button 
                    onClick={saveDatabase}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-bold text-sm hover:opacity-90"
                  >
                    💾 Сохранить всё
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Системные настройки */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="glass-card p-4 rounded-xl">
                <h3 className="font-bold text-lg mb-4">⚙️ Системные настройки</h3>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Комиссия за депозит (%)</label>
                      <input
                        type="number"
                        value={dbData.systemSettings?.depositFee || 0}
                        onChange={(e) => updateSystemSetting('depositFee', e.target.value)}
                        className="input-field"
                        step="0.1"
                        min="0"
                        max="10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Комиссия за вывод (TON)</label>
                      <input
                        type="number"
                        value={dbData.systemSettings?.withdrawalFee || 0.1}
                        onChange={(e) => updateSystemSetting('withdrawalFee', e.target.value)}
                        className="input-field"
                        step="0.01"
                        min="0"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">% в джекпот</label>
                      <input
                        type="number"
                        value={dbData.systemSettings?.lotteryPercentage || 20}
                        onChange={(e) => updateSystemSetting('lotteryPercentage', e.target.value)}
                        className="input-field"
                        min="0"
                        max="100"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Мин. вывод (TON)</label>
                      <input
                        type="number"
                        value={dbData.systemSettings?.minWithdrawal || 1}
                        onChange={(e) => updateSystemSetting('minWithdrawal', e.target.value)}
                        className="input-field"
                        step="0.1"
                        min="0.1"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div>
                      <p className="font-medium">Режим техобслуживания</p>
                      <p className="text-sm text-gray-400">Блокировка публичного доступа</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={dbData.systemSettings?.maintenanceMode || false}
                        onChange={(e) => updateSystemSetting('maintenanceMode', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-600"></div>
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="glass-card p-4 rounded-xl">
                <h4 className="font-bold text-lg mb-3">🔧 Инструменты разработчика</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <button 
                    onClick={() => {
                      localStorage.clear()
                      alert('LocalStorage очищен! Приложение перезагрузится.')
                      window.location.reload()
                    }}
                    className="bg-gradient-to-r from-red-600 to-pink-600 text-white py-3 rounded-lg font-bold text-sm hover:opacity-90"
                  >
                    Очистить LocalStorage
                  </button>
                  <button 
                    onClick={() => {
                      console.log('Database:', dbData)
                      console.log('User Stats:', userStats)
                      console.log('Transactions:', transactions)
                      alert('Данные выведены в консоль разработчика')
                    }}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 rounded-lg font-bold text-sm hover:opacity-90"
                  >
                    Отладка в консоли
                  </button>
                  <button 
                    onClick={() => {
                      const size = JSON.stringify(localStorage).length
                      alert(`Размер LocalStorage: ${Math.round(size / 1024)} KB\nИспользование: ${Math.round((size / (5 * 1024 * 1024)) * 100)}% от 5MB`)
                    }}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-lg font-bold text-sm hover:opacity-90"
                  >
                    Проверить размер
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Аналитика */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-4 rounded-xl">
                  <h3 className="font-bold text-lg mb-4">📊 Статистика использования</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Промокоды</p>
                        <p className="text-xs text-gray-400">Использовано / Всего</p>
                      </div>
                      <span className="text-2xl font-bold text-green-400">
                        {dbData.promoCodes?.filter(c => c.uses > 0).length || 0} / {dbData.promoCodes?.length || 0}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Активные игры</p>
                        <p className="text-xs text-gray-400">Включено / Всего</p>
                      </div>
                      <span className="text-2xl font-bold text-blue-400">
                        {Object.values(dbData.gameSettings || {}).filter(g => g.active).length} / {Object.keys(dbData.gameSettings || {}).length}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Размер данных</p>
                        <p className="text-xs text-gray-400">LocalStorage</p>
                      </div>
                      <span className="text-2xl font-bold text-yellow-400">
                        {Math.round(JSON.stringify(localStorage).length / 1024)} KB
                      </span>
                    </div>
                  </div>
                </div>

                <div className="glass-card p-4 rounded-xl">
                  <h3 className="font-bold text-lg mb-4">📈 Производительность</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Загрузка данных</span>
                        <span className="text-sm font-bold text-green-400">Мгновенно</span>
                      </div>
                      <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="w-full h-full bg-gradient-to-r from-green-500 to-cyan-500 rounded-full"></div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Сохранение данных</span>
                        <span className="text-sm font-bold text-green-400">~5ms</span>
                      </div>
                      <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="w-4/5 h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Резервное копирование</span>
                        <span className="text-sm font-bold text-yellow-400">~50ms</span>
                      </div>
                      <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="w-3/5 h-full bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card p-4 rounded-xl">
                <h3 className="font-bold text-lg mb-4">🔄 Информация о системе</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white/5 rounded-xl">
                    <p className="text-3xl font-bold text-green-400">100%</p>
                    <p className="text-sm text-gray-400 mt-1">Доступность</p>
                  </div>
                  <div className="text-center p-4 bg-white/5 rounded-xl">
                    <p className="text-3xl font-bold text-blue-400">0ms</p>
                    <p className="text-sm text-gray-400 mt-1">Задержка</p>
                  </div>
                  <div className="text-center p-4 bg-white/5 rounded-xl">
                    <p className="text-3xl font-bold text-yellow-400">∞</p>
                    <p className="text-sm text-gray-400 mt-1">Хранилище</p>
                  </div>
                  <div className="text-center p-4 bg-white/5 rounded-xl">
                    <p className="text-3xl font-bold text-purple-400">1.0</p>
                    <p className="text-sm text-gray-400 mt-1">Версия БД</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Футер */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-400">
              🗄️ LocalDB v1.0 • Все данные хранятся локально в браузере
            </p>
            <div className="flex items-center gap-2">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
              </div>
              <span className="text-xs text-green-400">Синхронизировано</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default LocalDBAdmin