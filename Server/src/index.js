// const Artifacts = require('./models/Artifacts');
// Artifacts.sync({ force: true })
//     .then(() => console.log('Table created...'))
//     .catch(err => console.log('Error: ' + err));

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const artifactsRoutes = require('./routes/Artifacts');
const users = require('./routes/users');

// Ensure model associations are loaded so includes (e.g., collection, museum, object_type)
require('./models/associations');
const user_roles = require('./routes/user_roles');
const catagory = require('./routes/catagory');
const collection = require('./routes/collection');
const object_type = require('./routes/object_type');
const museum = require('./routes/museum');
const authenticate = require('./routes/auth');
const backupRoute = require('./routes/backup');
require('dotenv').config();

const app = express();

//Middleware
app.use(cors());
app.use(bodyParser.json());

app.use('/api/artifacts', artifactsRoutes);
app.use('/api', users)
app.use('/api/user_roles', user_roles);
app.use('/api/catagory', catagory);
app.use('/api/collection', collection);
app.use('/api/object_type', object_type);
app.use('/api/museum', museum);
app.use('/api/backup', backupRoute);
app.use('/auth', authenticate);

//start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));