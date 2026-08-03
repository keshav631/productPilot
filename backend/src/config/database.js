const mongoose = require('mongoose')

async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI

  if (!mongoUri) {
    throw new Error('Missing MONGODB_URI environment variable.')
  }

  await mongoose.connect(mongoUri)
  console.log('MongoDB connected')
}

module.exports = { connectDatabase }
