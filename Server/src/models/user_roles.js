const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const user_roles = sequelize.define('user_roles', {
    user_role_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    role: {
        type: DataTypes.STRING,
        allowNull: false
    },
    permissions: {
        type: DataTypes.STRING,
        allowNull: false
    }
});

module.exports = user_roles;
