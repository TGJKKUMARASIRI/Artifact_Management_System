const users = require('../models/Users');

const seed_users = async () => {
    const roles = [
        {
            name: 'Admin',
            email: 'admin@example.com',
            password: 'admin123',
            role_id: 1
        },
        {
            name: 'User',
            email: 'user@example.com',
            password: 'user123',
            role_id: 2
        }
    ];

    try {
        for (const role of roles) {
            await users.findOrCreate({ where: role });
        }
        console.log('users seeded successfully.');
    } catch (err) {
        console.error('Error seeding users.', err);
    }
};

seed_users();