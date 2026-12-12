
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Get a book copy
async function getCopy(isbn, copyNo) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(
                `SELECT ISBN, CopyNo, RentalRate, Status, DateIn
                 FROM BookCopy
                 WHERE ISBN = @isbn AND CopyNo = @copyNo`
            );

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

// Update rental rate
async function updateRentalRate({ isbn, copyNo, rentalRate }) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .input('rentalRate', sql.SmallMoney, rentalRate)
            .query(
                `UPDATE BookCopy
                 SET RentalRate = @rentalRate
                 OUTPUT INSERTED.*
                 WHERE ISBN = @isbn AND CopyNo = @copyNo`
            );

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

// Delete book copy
async function deleteCopy(isbn, copyNo) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(
                'DELETE FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo'
            );

        return result.rowsAffected[0] > 0;

    } finally {
        if (connection) await connection.close();
    }
}

// Update copy status
async function updateStatus(isbn, copyNo, status) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .input('status', sql.Char(1), status)
            .query(
                `UPDATE BookCopy
                 SET Status = @status
                 WHERE ISBN = @isbn AND CopyNo = @copyNo`
            );

    } finally {
        if (connection) await connection.close();
    }
}

// Add new book copy
async function addCopy(isbn, copyNo, rentalRate) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .input('rentalRate', sql.SmallMoney, rentalRate)
            .query(
                `INSERT INTO BookCopy
                (ISBN, CopyNo, RentalRate, Status, DateIn)
                OUTPUT INSERTED.*
                VALUES
                (@isbn, @copyNo, @rentalRate, 'D',
                CAST(GETDATE() AS date))`
            );

        return result.recordset[0];

    } finally {
        if (connection) await connection.close();
    }
}

// async function getBookByIsbn(isbn){
//     let connection;
//     let transaction;

//     try {
//         connection = await sql.connect(dbConfig);

//         let bookRequest = connection.request

//         bookRequest.input('isbn', sql.Char(10), data.isbn);
//         bookRequest.input('title', sql.VarChar(200), data.title);
//         bookRequest.input('yearPublish', sql.Char(4), data.yearPublish);
//         bookRequest.input('publisherId', sql.SmallInt, data.publisherId);
//         bookRequest.input('bookCat', sql.Char(2), data.bookCat);

//         const bookResult = await bookRequest.query(
//             ` SELECT ISBN, Title, YearPublish, PublisherID, BookCat
//             FROM Book
//             WHERE @isbn, @title, @yearPublish, @publisherId, @bookCat)`
//         );

//         return bookResult.recordset;

//     } catch (err) {

//         // Undo both inserts if an error occurs
//         if (transaction) {
//             try {
//                 await transaction.rollback();
//             } catch (rollbackErr) {
//                 console.error('Error rolling back:', rollbackErr);
//             }
//         }

//         throw err;

//     } finally {
//         if (connection) {
//             await connection.close();
//         }
//     }
//  }

module.exports = {
    getCopy,
    updateRentalRate,
    deleteCopy,
    updateStatus,
    addCopy,
    // getBookByIsbn
};
