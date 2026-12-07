
const bookModel = require('../models/bookModel.js');

async function getAllBooks(req, res) {
    try {
        const books = await bookModel.getAllBooks(req.query.title);

        res.status(200).json(books);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function getBookByIsbn(req, res) {
    try {
        const book = await bookModel.getBookByIsbn(req.params.isbn);

        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        res.status(200).json(book);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function createBook(req, res) {
    try {
        const newBook = await bookModel.createBook(req.body);

        res.status(201).json(newBook);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

module.exports = {
    getAllBooks,
    getBookByIsbn,
    createBook,
};
