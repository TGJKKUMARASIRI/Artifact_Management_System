const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const catagory = require('./catagory');

const collection = sequelize.define('collection', {
    collection_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    collection_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    catagory_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: catagory,
            key: 'catagory_id',
        },
    },
    deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    }
})

module.exports = collection;