const Users = require("./Users");
const user_roles = require("./user_roles");
const user_log = require("./user_log");
const admin_log = require("./admin_log");

const Artifacts = require("./Artifacts");
const catagory = require("./catagory");
const collection = require("./collection");
const object_type = require("./object_type");
const museum = require("./museum");


// ----------------------------------------------
// USER → ROLE
// ----------------------------------------------
Users.belongsTo(user_roles, {
    foreignKey: "role_id",
    as: "role"
});

user_roles.hasMany(Users, {
    foreignKey: "role_id"
});


// ----------------------------------------------
// USER LOGS
// ----------------------------------------------
user_log.belongsTo(Users, {
    foreignKey: "user_id"
});

Users.hasMany(user_log, {
    foreignKey: "user_id"
});


// ----------------------------------------------
// ADMIN LOGS
// ----------------------------------------------
admin_log.belongsTo(Users, {
    foreignKey: "user_id"
});

Users.hasMany(admin_log, {
    foreignKey: "user_id"
});


// ----------------------------------------------
// CATEGORY → COLLECTION
// ----------------------------------------------
collection.belongsTo(catagory, {
    foreignKey: "catagory_id"
});

catagory.hasMany(collection, {
    foreignKey: "catagory_id"
});


// ----------------------------------------------
// COLLECTION → OBJECT TYPE
// ----------------------------------------------
object_type.belongsTo(collection, {
    foreignKey: "collection_id"
});

collection.hasMany(object_type, {
    foreignKey: "collection_id"
});


// ----------------------------------------------
// CATEGORY / COLLECTION / OBJECT TYPE / MUSEUM → ARTIFACTS
// ----------------------------------------------
Artifacts.belongsTo(catagory, {
    foreignKey: "catagory_id"
});
catagory.hasMany(Artifacts, {
    foreignKey: "catagory_id"
});

Artifacts.belongsTo(collection, {
    foreignKey: "collection_id"
});
collection.hasMany(Artifacts, {
    foreignKey: "collection_id"
});

Artifacts.belongsTo(object_type, {
    foreignKey: "object_type_id"
});
object_type.hasMany(Artifacts, {
    foreignKey: "object_type_id"
});

Artifacts.belongsTo(museum, {
    foreignKey: "museum_id"
});
museum.hasMany(Artifacts, {
    foreignKey: "museum_id"
});


// ----------------------------------------------
// EXPORT ALL MODELS FOR CONVENIENCE
// ----------------------------------------------
module.exports = {
    Users,
    user_roles,
    user_log,
    admin_log,

    Artifacts,
    catagory,
    collection,
    object_type,
    museum
};
