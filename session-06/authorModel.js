const sql = require('mssql/msnodesqlv8');
const dbConfig = require('./dbConfig');

async function getAll() {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request().query('SELECT AuthorID, Name FROM Authors');
        res.status(200).json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (connection) {
            await connection.close();
        } catch (closeErr) {
            console.error('Error closing connection:', closeErr);
        }
    }
}

module.exports = {
    getAll
};