const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jobRoutes = require('./routes/jobRoutes');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

const connectWithRetry = () => {
  mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/jobs-db')
    .then(() => console.log('Job Service: MongoDB connected'))
    .catch(err => {
      console.error('Job Service: MongoDB connection failed, retrying in 5s...', err.message);
      setTimeout(connectWithRetry, 5000);
    });
};
connectWithRetry();

app.use('/api/jobs', jobRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'job-service' }));

app.listen(PORT, () => console.log(`Job Service running on port ${PORT}`));
