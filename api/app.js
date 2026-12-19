const express = require('express');
const mongooseConfig = require('./mongooseConfig') // adds config to handle error from required and unique fields

const userRoutes = require('./routes/user')
const authRoutes = require('./routes/authentication')
const accountRoutes = require('./routes/account')
const pakRoutes = require('./routes/pak')
const kapRoutes = require('./routes/kap')
const contactRoutes = require('./routes/contact')
const kapmasterRoutes = require('./routes/kapmaster')
const mailRoutes = require('./routes/mail')
const stripeRoutes = require('./routes/stripe')
const subRoutes = require('./routes/subscription')
const facebookRoutes = require('./routes/facebook')
const dashboardRoutes = require('./routes/dashboard')

require('dotenv').config();

const app = express();

app.use(express.static('public')) // serve static files in public folder (expose it)

app.use(express.json()) // intercept requests with content type = json and inject it in req.body (idem as lib body parser)

const mongoose = require('mongoose');
const { initData } = require('./services/initAppData');


mongoose.connect(process.env.MONGO_URL)
  .then(async () => { 
    console.log('Database connection successful');
    await initData(); // Test après la connexion réussie
  })
  .catch((err) => console.log(err));
const db = mongoose.connection;



app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content, Accept, Content-Type, Authorization, accountid, access-token');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  next();
});

app.use('/api/auth', authRoutes)
app.use('/api/account', accountRoutes)
app.use('/api/pak', pakRoutes)
app.use('/api/kap', kapRoutes)
app.use('/api/contact', contactRoutes)

app.use('/api/user', userRoutes)
app.use('/api/kapmaster', kapmasterRoutes)
app.use('/api/mail', mailRoutes)
app.use('/api/stripe', stripeRoutes)
app.use('/api/subscription', subRoutes)
app.use('/api/facebook', facebookRoutes)
app.use('/api/dashboard', dashboardRoutes)

module.exports = { app, db };
