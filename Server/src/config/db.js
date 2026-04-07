const { Sequelize } = require('sequelize');
require('dotenv').config();
const path = require('path');

// const sequelize = new Sequelize(
//     process.env.DB_NAME, 
//     process.env.DB_USER, 
//     process.env.DB_PASS, 
//     {
//         host: process.env.DB_HOST,
//         dialect: 'mysql',
//         port: process.env.DB_PORT,
//     }
// );

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../data/database.sqlite'), // adjust path as needed
    logging: false, // optional: disables SQL logging
});

sequelize.authenticate()
    .then(() => console.log('Database connected...'))
    .catch(err => console.log('Error: ' + err));

module.exports = sequelize;