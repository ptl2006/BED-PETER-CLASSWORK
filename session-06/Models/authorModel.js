
const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAll() {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .query('SELECT AuthorID, Name FROM Author');

        return result.recordset;

    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

module.exports = {
    getAll
};
