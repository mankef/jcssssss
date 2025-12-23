// Утилиты для работы с LocalStorage как с базой данных

export const localStorageDB = {
  // Инициализация базы данных
  initDatabase() {
    try {
      const dbExists = localStorage.getItem('casino_db_initialized')
      
      if (!dbExists) {
        const initialData = {
          promoCodes: [],
          gameSettings: {},
          systemSettings: {
            maintenanceMode: false,
            depositFee: 0,
            withdrawalFee: 0.1,
            lotteryPercentage: 20,
            minWithdrawal: 1,
            maxWithdrawal: 10000
          },
          analytics: {
            totalDeposits: 0,
            totalWithdrawals: 0,
            totalUsers: 0,
            dailyRevenue: 0
          },
          users: [],
          version: '1.0',
          createdAt: new Date().toISOString()
        }
        
        localStorage.setItem('casino_db_data', JSON.stringify(initialData))
        localStorage.setItem('casino_db_initialized', 'true')
        console.log('База данных инициализирована')
      }
      
      return true
    } catch (error) {
      console.error('Ошибка инициализации базы данных:', error)
      return false
    }
  },

  // Получить все данные
  getAllData() {
    try {
      const data = localStorage.getItem('casino_db_data')
      return data ? JSON.parse(data) : null
    } catch (error) {
      console.error('Ошибка получения данных:', error)
      return null
    }
  },

  // Обновить данные
  updateData(updates) {
    try {
      const currentData = this.getAllData() || {}
      const newData = { ...currentData, ...updates }
      localStorage.setItem('casino_db_data', JSON.stringify(newData))
      return true
    } catch (error) {
      console.error('Ошибка обновления данных:', error)
      return false
    }
  },

  // Получить конкретную коллекцию
  getCollection(collectionName) {
    const data = this.getAllData()
    return data ? data[collectionName] || [] : []
  },

  // Добавить запись в коллекцию
  addToCollection(collectionName, item) {
    const data = this.getAllData()
    if (!data) return false

    const collection = data[collectionName] || []
    const newItem = { ...item, id: Date.now(), createdAt: new Date().toISOString() }
    const updatedCollection = [...collection, newItem]
    
    return this.updateData({ [collectionName]: updatedCollection })
  },

  // Обновить запись в коллекции
  updateInCollection(collectionName, id, updates) {
    const data = this.getAllData()
    if (!data) return false

    const collection = data[collectionName] || []
    const updatedCollection = collection.map(item => 
      item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item
    )
    
    return this.updateData({ [collectionName]: updatedCollection })
  },

  // Удалить запись из коллекции
  removeFromCollection(collectionName, id) {
    const data = this.getAllData()
    if (!data) return false

    const collection = data[collectionName] || []
    const updatedCollection = collection.filter(item => item.id !== id)
    
    return this.updateData({ [collectionName]: updatedCollection })
  },

  // Получить статистику базы данных
  getDatabaseStats() {
    try {
      const data = this.getAllData()
      if (!data) return null

      const stats = {
        totalCollections: Object.keys(data).length,
        totalSize: JSON.stringify(localStorage).length,
        promoCodesCount: data.promoCodes?.length || 0,
        activePromoCodes: data.promoCodes?.filter(c => c.active).length || 0,
        lastUpdated: data.updatedAt || data.createdAt
      }

      return stats
    } catch (error) {
      console.error('Ошибка получения статистики:', error)
      return null
    }
  },

  // Очистить всю базу данных
  clearDatabase() {
    try {
      localStorage.removeItem('casino_db_data')
      localStorage.removeItem('casino_db_initialized')
      return true
    } catch (error) {
      console.error('Ошибка очистки базы данных:', error)
      return false
    }
  },

  // Создать резервную копию
  createBackup() {
    try {
      const data = this.getAllData()
      if (!data) return null

      const backup = {
        ...data,
        backupCreatedAt: new Date().toISOString(),
        backupVersion: '1.0'
      }

      return JSON.stringify(backup, null, 2)
    } catch (error) {
      console.error('Ошибка создания резервной копии:', error)
      return null
    }
  },

  // Восстановить из резервной копии
  restoreBackup(backupString) {
    try {
      const backup = JSON.parse(backupString)
      localStorage.setItem('casino_db_data', JSON.stringify(backup))
      localStorage.setItem('casino_db_initialized', 'true')
      return true
    } catch (error) {
      console.error('Ошибка восстановления из резервной копии:', error)
      return false
    }
  }
}

// Инициализация базы данных при загрузке приложения
if (typeof window !== 'undefined') {
  localStorageDB.initDatabase()
}