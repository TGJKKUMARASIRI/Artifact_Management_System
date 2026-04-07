const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const collection = require('./collection');

const object_type = sequelize.define('object_type', {
    object_type_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    object_type_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    collection_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: collection,
            key: 'collection_id',
        },
    },
    deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    }
})

module.exports = object_type;