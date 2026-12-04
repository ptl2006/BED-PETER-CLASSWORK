
// const sql = require('mssql/msnodesqlv8');

const dbConfig = {
    
    server: 'localhost',
    port: 1433, 
    database: 'NPBookstore',
    user: 'npbookstore_user',
    password: 'Np@1234',
    options: {
        trustServerCertificate: true
    } ,
};

module.exports = dbConfig;

