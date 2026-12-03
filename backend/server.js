require('dotenv').config();
const express = require('express');
const cors = require('cors');

const requireAuth = require('./src/middleware/auth');
const foodRoutes = require('./src/routes/food');
const chatRoutes = require('./src/routes/chat');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Food Share API is running' }));

app.use('/api/food', requireAuth, foodRoutes);
app.use('/api/chat', requireAuth, chatRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));