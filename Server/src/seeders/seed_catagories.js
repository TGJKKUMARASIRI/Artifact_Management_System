const catagories = require('../models/catagory');

const seed_catagories = async () => {
    const roles = [
        { catagory_name: 'Ethnology' },
        { catagory_name: 'Cultural'}
    ];

    try {
        for (const role of roles) {
            await catagories.findOrCreate({ where: role });
        }
        console.log('Catagories seeded successfully.');
    } catch (err) {
        console.error('Error seeding catagories.', err);
    }
};

seed_catagories();