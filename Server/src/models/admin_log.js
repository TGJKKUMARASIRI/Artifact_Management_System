const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const Users = require("./Users");

const admin_log = sequelize.define('admin_log', {
    admin_log_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Users,
            key: 'user_id',
        },
    },
    action: {
        type: DataTypes.STRING,
        allowNull: false
    },
    action_user_id: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    action_detail: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    timestamp: {
        type: DataTypes.DATE,   
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
})

module.exports = admin_log;