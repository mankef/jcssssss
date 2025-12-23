// API endpoints for CryptoBot integration
app.post('/api/v1/cryptobot/create-invoice', async (req, res) => {
  try {
    const { user_id, amount, currency, description } = req.body
    
    // Call CryptoBot API
    const response = await fetch('https://pay.crypt.bot/createInvoice', {
      method: 'POST',
      headers: {
        'Crypto-Pay-API-Token': process.env.CRYPTOBOT_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        asset: currency,
        amount: amount,
        description: description,
        paid_btn_name: 'view_wallet',
        paid_btn_url: 'https://t.me/CryptoBot',
        payload: JSON.stringify({ user_id })
      })
    })
    
    const data = await response.json()
    
    if (data.ok) {
      // Save to database
      await db.invoices.create({
        invoice_id: data.result.invoice_id,
        user_id: user_id,
        amount: amount,
        currency: currency,
        status: 'pending',
        invoice_url: data.result.bot_invoice_url,
        created_at: new Date()
      })
      
      res.json({
        success: true,
        invoice_id: data.result.invoice_id,
        invoice_url: data.result.bot_invoice_url
      })
    } else {
      throw new Error(data.error)
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/v1/cryptobot/withdraw', async (req, res) => {
  try {
    const { user_id, amount, currency, address } = req.body
    
    // Call CryptoBot API
    const response = await fetch('https://pay.crypt.bot/createWithdrawal', {
      method: 'POST',
      headers: {
        'Crypto-Pay-API-Token': process.env.CRYPTOBOT_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        asset: currency,
        amount: amount,
        address: address,
        comment: `Withdrawal for user ${user_id}`
      })
    })
    
    const data = await response.json()
    
    if (data.ok) {
      // Save to database
      await db.withdrawals.create({
        withdrawal_id: data.result.withdrawal_id,
        user_id: user_id,
        amount: amount,
        currency: currency,
        address: address,
        status: 'pending',
        created_at: new Date()
      })
      
      res.json({
        success: true,
        withdrawal_id: data.result.withdrawal_id
      })
    } else {
      throw new Error(data.error)
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.get('/api/v1/cryptobot/check-status/:id', async (req, res) => {
  try {
    const invoice = await db.invoices.findOne({ invoice_id: req.params.id })
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' })
    }
    
    // Check status from CryptoBot
    const response = await fetch(`https://pay.crypt.bot/getInvoices?invoice_ids=${req.params.id}`, {
      headers: {
        'Crypto-Pay-API-Token': process.env.CRYPTOBOT_API_KEY
      }
    })
    
    const data = await response.json()
    
    if (data.ok && data.result.items.length > 0) {
      const status = data.result.items[0].status
      
      // Update database
      await db.invoices.update(
        { invoice_id: req.params.id },
        { status: status === 'paid' ? 'completed' : status }
      )
      
      // Credit user balance if paid
      if (status === 'paid') {
        await db.users.update(
          { user_id: invoice.user_id },
          { $inc: { balance: invoice.amount } }
        )
      }
      
      res.json({ status: status === 'paid' ? 'completed' : status })
    } else {
      res.json({ status: invoice.status })
    }
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})