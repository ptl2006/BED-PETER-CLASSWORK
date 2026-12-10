
const Joi = require('joi');
const bookModel = require('../models/bookModel.js');
const bookCopyModel = require('../models/bookCopyModel.js');

// Validate ISBN and Copy Number
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required()
});

// Validate new copy details
const addCopySchema = Joi.object({
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().min(2.5).required()
});

// Validate rental rate
const rentalRateSchema = Joi.object({
    rentalRate: Joi.number().min(2.5).required()
});

// GET a specific book copy
async function getCopy(req, res) {
    try {
        const { error, value } = copySchema.validate(req.params);

        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const copy = await bookCopyModel.getCopy(value.isbn, value.copyNo);

        if (!copy) {
            return res.status(404).json({ error: 'Book copy not found.' });
        }

        res.status(200).json(copy);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// DELETE a book copy
async function deleteCopy(req, res) {
    try {
        const { error, value } = copySchema.validate(req.params);

        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const deleted = await bookCopyModel.deleteCopy(value.isbn, value.copyNo);

        if (!deleted) {
            return res.status(404).json({ error: 'Book copy not found.' });
        }

        res.status(204).send();
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Rent a book copy
async function rentCopy(req, res) {
    try {
        const { error, value } = copySchema.validate(req.params);

        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const copy = await bookCopyModel.getCopy(value.isbn, value.copyNo);

        if (!copy) {
            return res.status(404).json({ error: 'Book copy not found.' });
        }

        if (copy.Status !== 'D') {
            return res.status(409).json({ error: 'Book copy is not available for rent.' });
        }

        await bookCopyModel.updateStatus(value.isbn, value.copyNo, 'M');

        res.status(200).json({
            message: 'Book copy rented successfully.'
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Return a book copy
async function returnCopy(req, res) {
    try {
        const { error, value } = copySchema.validate(req.params);

        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const copy = await bookCopyModel.getCopy(value.isbn, value.copyNo);

        if (!copy) {
            return res.status(404).json({ error: 'Book copy not found.' });
        }

        if (copy.Status !== 'M') {
            return res.status(409).json({ error: 'Book copy is not currently rented.' });
        }

        await bookCopyModel.updateStatus(value.isbn, value.copyNo, 'D');

        res.status(200).json({
            message: 'Book copy returned successfully.'
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Add a new book copy
async function createCopy(req, res) {
    try {
        const isbnSchema = Joi.string().length(10).required();
        const { error: isbnError, value: isbn } = isbnSchema.validate(req.params.isbn);

        if (isbnError) {
            return res.status(400).json({ error: isbnError.details[0].message });
        }

        const { error, value } = addCopySchema.validate(req.body);

        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const book = await bookModel.getBookByIsbn(isbn);

        if (!book) {
            return res.status(404).json({ error: 'Book not found.' });
        }

        const newCopy = await bookCopyModel.addCopy(
            isbn,
            value.copyNo,
            value.rentalRate
        );

        res.status(201).json(newCopy);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Update the rental rate of a book copy
async function updateRentalRate(req, res) {
    try {
        const { error: paramsError, value: params } = copySchema.validate(req.params);

        if (paramsError) {
            return res.status(400).json({ error: paramsError.details[0].message });
        }

        const { error, value } = rentalRateSchema.validate(req.body);

        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const copy = await bookCopyModel.getCopy(params.isbn, params.copyNo);

        if (!copy) {
            return res.status(404).json({ error: 'Book copy not found.' });
        }

        const updatedCopy = await bookCopyModel.updateRentalRate({
            isbn: params.isbn,
            copyNo: params.copyNo,
            rentalRate: value.rentalRate
        });

        res.status(200).json(updatedCopy);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

module.exports = {
    getCopy,
    deleteCopy,
    rentCopy,
    returnCopy,
    createCopy,
    updateRentalRate
};
