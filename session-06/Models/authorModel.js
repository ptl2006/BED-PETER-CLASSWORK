
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Get all authors
async function getAll() {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .query('SELECT AuthorID, Name FROM Author');

        return result.recordset;

    } finally {
        if (connection) await connection.close();
    }
}

// Get author by ID
async function getById(id) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.SmallInt, id)
            .query(
                'SELECT AuthorID, Name FROM Author WHERE AuthorID = @id'
            );

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

// Create a new author
async function create(id, name) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.SmallInt, id)
            .input('name', sql.VarChar(50), name)
            .query(
                `INSERT INTO Author (AuthorID, Name)
                 OUTPUT INSERTED.*
                 VALUES (@id, @name)`
            );

        return result.recordset[0];

    } finally {
        if (connection) await connection.close();
    }
}

// Update author name
async function update(id, name) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.SmallInt, id)
            .input('name', sql.VarChar(50), name)
            .query(
                'UPDATE Author SET Name = @name WHERE AuthorID = @id'
            );

        return result.rowsAffected[0] > 0;

    } finally {
        if (connection) await connection.close();
    }
}

// Delete author
async function remove(id) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.SmallInt, id)
            .query(
                'DELETE FROM Author WHERE AuthorID = @id'
            );

        return result.rowsAffected[0] > 0;

    } finally {
        if (connection) await connection.close();
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
