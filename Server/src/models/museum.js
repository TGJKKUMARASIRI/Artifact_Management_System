const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const museum = sequelize.define('museum', {
    museum_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    museum_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    }
})

module.exports = museum;