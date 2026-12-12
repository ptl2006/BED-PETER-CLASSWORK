const sql = require ('mssql');
const dbConfig = require("../dbConfig");

// Create a new book
async function createBook(data) {
    let connection;
    let transaction;

    try {
        connection = await sql.connect(dbConfig);
        transaction = new sql.Transaction(connection);

         // Accept uppercase or lowercase JSON property names
        const isbn = data.ISBN ?? data.isbn;
        const title = data.Title ?? data.title;
        const yearPublish = data.YearPublish ?? data.yearPublish;
        const publisherId = data.PublisherID ?? data.publisherId;
        const bookCat = data.BookCat ?? data.bookCat;
        const authorId = data.AuthorID ?? data.authorId;

        // Check received values
        console.log("ISBN:", isbn);
        console.log("Author ID:", authorId);

        // Check for missing required values
        if (!isbn || !title || !yearPublish ||
            publisherId == null || !bookCat || authorId == null) {
            throw new Error("Missing required book or author information.");
        }

        const bookRequest = transaction.request();

        bookRequest.input('isbn', sql.Char(10), data.isbn);
        bookRequest.input('title', sql.VarChar(200), data.title);
        bookRequest.input('yearPublish', sql.Char(4), data.yearPublish);
        bookRequest.input('publisherId', sql.SmallInt, data.publisherId);
        bookRequest.input('bookCat', sql.Char(2), data.bookCat);
        
        await transaction.begin();

        const bookResult = await bookRequest.query(
            `INSERT INTO Book
            (ISBN, Title, YearPublish, PublisherID, BookCat)
            OUTPUT INSERTED.*
            VALUES
            (@isbn, @title, @yearPublish, @publisherId, @bookCat)`
        );

        // Insert into BookAuthor table
        const authorRequest = transaction.request();

        authorRequest.input('isbn', sql.Char(10), data.isbn);
        authorRequest.input('authorId', sql.SmallInt, data.authorId);

        await authorRequest.query(
            `INSERT INTO BookAuthor
            (ISBN, AuthorID)
            VALUES
            (@isbn, @authorId)`
        );

        // Save both inserts together
        await transaction.commit();

        return bookResult.recordset[0];

    } catch (err) {

        // Undo both inserts if an error occurs
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackErr) {
                console.error('Error rolling back:', rollbackErr);
            }
        }

        throw err;

    } finally {
        if (connection) {
            await connection.close();
        }
    }
}
 async function getBookByIsbn(isbn){
    let connection;
    let transaction;

    try {
        connection = await sql.connect(dbConfig);

        let bookRequest = connection.request();

        bookRequest.input('isbn', sql.Char(10), isbn);

        const bookResult = await bookRequest.query(
            ` SELECT ISBN, Title, YearPublish, PublisherID, BookCat
            FROM Book
            WHERE isbn = @isbn`
        );

        return bookResult.recordset;

    } catch (err) {
        console.log(err);
        throw err;

    } finally {
        if (connection) {
            await connection.close();
        }
    }
 }

 async function getAllBooks(){
     let connection;
    let transaction;

    try {
        connection = await sql.connect(dbConfig);

        let bookRequest = connection.request()

        const bookResult = await bookRequest.query(
            ` SELECT ISBN, Title, YearPublish, PublisherID, BookCat
            FROM Book `
        );

        return bookResult.recordset;

    } catch (err) {
        console.log(err);
        throw err;

    } finally {
        if (connection) {
            await connection.close();
        }
    }
 }

 module.exports ={
    getBookByIsbn,
    createBook,
    getAllBooks

 }