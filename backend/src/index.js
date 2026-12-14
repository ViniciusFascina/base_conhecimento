require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const path = require('path')

const app = express()

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }))
app.use(morgan('dev'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

app.use('/api/auth', require('./routes/auth.routes'))
app.use('/api/articles', require('./routes/articles.routes'))
app.use('/api/categories', require('./routes/categories.routes'))
app.use('/api/users', require('./routes/users.routes'))
app.use('/api/search', require('./routes/search.routes'))
app.use('/api/metrics', require('./routes/metrics.routes'))

app.get('/api/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))

app.use((err, req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Erro interno do servidor' })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`)
})
