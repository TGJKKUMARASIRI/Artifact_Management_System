const user_roles = require('../models/user_roles');

const seed_user_roles = async () => {
    const roles = [
        {
            role: 'Super_Admin',
            permissions: 'create_acount,update_acount,delete_acount,create_artifact_ethnology,update_artifact_ethnology,create_artifact_cultural,update_artifact_cultural,delete_artifact,search_artifact_ethnology,search_artifact_cultural'
        },
        {
            role: 'Admin',
            permissions: 'create_acount,update_acount,delete_acount'
        },
        {
            role: 'Director',
            permissions: 'create_artifact_ethnology,update_artifact_ethnology,create_artifact_cultural,update_artifact_cultural,delete_artifact,search_artifact_ethnology,search_artifact_cultural'
        },
        {
            role: 'Cultural_Staff',
            permissions: 'create_artifact_cultural,update_artifact_cultural,search_artifact_cultural'
        },
        {
            role: 'Ethnology_Staff',
            permissions: 'create_artifact_ethnology,update_artifact_ethnology,search_artifact_ethnology'
        },
        {
            role: 'Cultural_Student',
            permissions: 'search_artifact_cultural'
        },
        {
            role: 'Ethnology_Student',
            permissions: 'search_artifact_ethnology'
        }
    ];

    try {
        for (const role of roles) {
            await user_roles.findOrCreate({ where: role });
        }
        console.log('user_roles seeded successfully.');
    } catch (err) {
        console.error('Error seeding user_roles.', err);
    }
};

seed_user_roles();