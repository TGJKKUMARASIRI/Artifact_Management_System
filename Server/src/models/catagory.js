const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const catagory = sequelize.define('catagory', {
    catagory_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    catagory_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    }
})

module.exports = catagory;