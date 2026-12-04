
const express = require('express');
const sql = require('mssql');
const dbConfig = require('./dbConfig');

// Import routes and controllers
const publisherRoutes = require('./routes/publishers');
const authorController = require('./controllers/authorController');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

const app = express();
const port = 3000;

app.use(express.json());

// Publisher routes
app.use('/publishers', publisherRoutes);

// Home route
app.get('/', (req, res) => {
    res.send('Bookcat API is running!');
});

// Database test
app.get('/db-test', async (req, res) => {
    let pool;

    try {
        pool = await sql.connect(dbConfig);

        const result = await pool.request()
            .query('SELECT COUNT(*) AS Total FROM Author');

        res.status(200).json({
            connected: true,
            authors: result.recordset[0].Total
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });

    } finally {
        if (pool) await pool.close();
    }
});

// Author routes
app.get('/authors', authorController.getAll);

// Book routes
app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.post('/books', bookController.createBook);

// BookCopy routes
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);
// app.post('/books/:isbn/copies', bookCopyController.createCopy);
app.post('/books', (req, res) => {
    console.log("POST /books route reached!");
    console.log(req.body);

    res.status(200).json({
        message: "POST route is working!",
        receivedData: req.body
    });
});

app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRentalRate);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRentalRate);

app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);

// Start server
app.listen(port, () => {
    console.log(`bookcat-api listening on http://localhost:${port}`);
});
