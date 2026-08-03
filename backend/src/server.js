require('dotenv').config()
const app = require('./app')
const { connectDatabase } = require('./config/database')

const PORT = process.env.PORT || 5000

async function startServer() {
  await connectDatabase()

  app.listen(PORT, () => {
    console.log(`Backend listening on port ${PORT}`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start server:', error.message)
  process.exit(1)
})
