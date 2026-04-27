const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const applicationRoutes = require('./routes/applicationRoutes');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

const connectWithRetry = () => {
  mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/applications-db')
    .then(() => console.log('Application Service: MongoDB connected'))
    .catch(err => {
      console.error('Application Service: MongoDB connection failed, retrying in 5s...', err.message);
      setTimeout(connectWithRetry, 5000);
    });
};
connectWithRetry();

app.use('/api/applications', applicationRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'application-service' }));

app.listen(PORT, () => console.log(`Application Service running on port ${PORT}`));
