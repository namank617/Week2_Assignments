const express = require('express');
const sequelize = require('./config/db');
const User = require('./models/User');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.static('public'));
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: "Authentication Server is running successfully."
    });
});

const PORT = process.env.PORT || 5000;

sequelize.sync({ force: false })
    .then(() => {
        console.log("Database and tables synchronized successfully.");
        
        app.listen(PORT, () => {
            console.log(`Server is successfully running on port ${PORT}.`);
        });
    })
    .catch(err => {
        console.error("Database connection failed. Error details:", err);
    });

