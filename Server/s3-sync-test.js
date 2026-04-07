const { S3Client } = require('@aws-sdk/client-s3');
const { S3SyncClient } = require('s3-sync-client');
const s3 = new S3Client({region:'us-east-1', credentials:{accessKeyId:'x',secretAccessKey:'y'}, endpoint:'http://localhost:9000'}); // dummy
const { sync } = new S3SyncClient({ client: s3 });
sync('src/uploads', 's3://test/foo', {
    commandInput: (input) => { 
        console.log("INPUT KEYS:", Object.keys(input)); 
        console.log("BODY path:", input.Body?.path);
        return {}; 
    }
}).catch(console.error);