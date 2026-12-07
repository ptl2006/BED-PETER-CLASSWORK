
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Get all books
async function getAllBooks(title) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();

        let query = 'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book';

        if (title) {
            query += " WHERE Title LIKE '%' + @title + '%'";
            request.input('title', sql.VarChar(200), title);
        }

        const result = await request.query(query);

        return result.recordset;

    } finally {
        if (connection) await connection.close();
    }
}

// Get book using ISBN
async function getBookByIsbn(isbn) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .query(
                'SELECT ISBN, Title, YearPublish, PublisherID, BookCat ' +
                'FROM Book WHERE ISBN = @isbn'
            );

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

// Create a new book
async function createBook(data) {
    let connection;
    let transaction;

    try {
        connection = await sql.connect(dbConfig);

        transaction = new sql.Transaction(connection);
        await transaction.begin();

        const bookRequest = transaction.request();

        bookRequest.input('isbn', sql.Char(10), data.ISBN);
        bookRequest.input('title', sql.VarChar(200), data.Title);
        bookRequest.input('yearPublish', sql.SmallInt, data.YearPublish);

        // Check PublisherID's actual SQL data type and length
        bookRequest.input('publisherId', sql.SmallInt, data.PublisherID);

        bookRequest.input('bookCat', sql.Char(2), data.BookCat);

        const bookResult = await bookRequest.query(
            `INSERT INTO Book
            (ISBN, Title, YearPublish, PublisherID, BookCat)
            OUTPUT INSERTED.*
            VALUES
            (@isbn, @title, @yearPublish, @publisherId, @bookCat)`
        );

        await transaction.commit();

        return bookResult.recordset[0];

    } catch (err) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackErr) {
                console.error(rollbackErr);
            }
        }

        throw err;

    } finally {
        if (connection) await connection.close();
    }
}

async function updateBook(data) {
    let connection;
    let transaction;

    try {
        connection = await sql.connect(dbConfig);

        transaction = new sql.Transaction(connection);
        await transaction.begin();

        const bookRequest = transaction.request();

        bookRequest.input('isbn', sql.Char(10), data.ISBN);
        bookRequest.input('title', sql.VarChar(200), data.Title);
        bookRequest.input('yearPublish', sql.SmallInt, data.YearPublish);

        // Check PublisherID's actual SQL data type and length
        bookRequest.input('publisherId', sql.SmallInt, data.PublisherID);

        bookRequest.input('bookCat', sql.Char(2), data.BookCat);

        const bookResult = await bookRequest.query(
            `INSERT INTO Book
            (ISBN, Title, YearPublish, PublisherID, BookCat)
            OUTPUT INSERTED.*
            VALUES
            (@isbn, @title, @yearPublish, @publisherId, @bookCat)`
        );

        await transaction.commit();

        return bookResult.recordset[0];

    } catch (err) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackErr) {
                console.error(rollbackErr);
            }
        }

        throw err;

    } finally {
        if (connection) await connection.close();
    }
}

module.exports = {
    getAllBooks,
    getBookByIsbn,
    createBook
};
