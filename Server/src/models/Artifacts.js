const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const catagory = require('./catagory');
const collection = require('./collection');
const object_type = require('./object_type');
const museum = require('./museum');

const Artifacts = sequelize.define('Artifacts', {
    artifact_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    url_artifact: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    url_rgpage: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    location: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    repage_no: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    photo_id: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    registration_id: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    catagory_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: catagory,
            key: 'catagory_id',
        },
    },
    collection_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: collection,
            key: 'collection_id',
        },
    },
    object_type_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: object_type,
            key: 'object_type_id',
        },
    },
    museum_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: museum,
            key: 'museum_id',
        },
    },
    origin: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    acquisition_date: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    acquisition_method: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    period: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    material: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    measurements: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    current_location: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    remark: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    tags: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    image_vector: {
        type: DataTypes.TEXT, // We store the 128 numbers here as a stringified array
        allowNull: true,
    },
    deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    }
});

Artifacts.belongsTo(catagory, {foreignKey: 'catagory_id'});

module.exports = Artifacts;