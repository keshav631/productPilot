require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const { initializeFirebaseAdmin } = require('./config/firebase')
const indexRoutes = require('./routes')

initializeFirebaseAdmin()

const app = express()

app.use(helmet())
app.use(cors())
app.use(morgan('dev'))
app.use(express.json())

app.use('/', indexRoutes)

module.exports = app
