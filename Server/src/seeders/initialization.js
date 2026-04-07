// const sequelize = require('../config/db');
// // const catagories = require('../models/catagory');
// // const artifact = require('../models/Artifacts');
// // const user_roles = require('../models/user_roles');
// const users = require('../models/Users');

// const sync_database = async () => {
//     try {
//         await sequelize.sync({ force: true });
//         console.log('Database synchronized successfully.');
//     } catch (err) {
//         console.error('Error synchronizing database.', err);
//     }
// };

// sync_database();

const sequelize = require("../config/db");

// Load associations BEFORE sync
require("../models/associations");

const sync_database = async () => {
    try {
        await sequelize.sync({ force: true });
        console.log("Database synchronized successfully.");
    } catch (err) {
        console.error("Error synchronizing database:", err);
    }
};

sync_database();
