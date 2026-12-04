
const Joi = require('joi');

const bookModel = require('../models/bookModel.js');
const bookCopyModel = require('../models/bookCopyModel.js');

// Validate ISBN and Copy Number
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required()
});

// Validate new book copy
const addCopySchema = Joi.object({
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().min(2.5).required()
});

// Validate rental rate
const rentalRateSchema = Joi.object({
    rentalRate: Joi.number().min(2.5).required()
});

// Get book copy
async function getCopy(req, res) {
    try {
        const copy = await bookCopyModel.getCopy(
            req.params.isbn,
            req.params.copyNo
        );

        if (!copy) {
            return res.status(404).json({ error: 'Book copy not found' });
        }

        res.status(200).json(copy);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Delete book copy
async function deleteCopy(req, res) {
    try {
        const deleted = await bookCopyModel.deleteCopy(
            req.params.isbn,
            req.params.copyNo
        );

        if (!deleted) {
            return res.status(404).json({ error: 'Book copy not found' });
        }

        res.status(204).send();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Rent book copy
async function rentCopy(req, res) {
    const { error, value } = copySchema.validate(req.params);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        const copy = await bookCopyModel.getCopy(
            value.isbn,
            value.copyNo
        );

        if (!copy) {
            return res.status(404).json({ error: 'Book copy not found' });
        }

        if (copy.Status !== 'D') {
            return res.status(409).json({ error: 'Copy is already rented' });
        }

        await bookCopyModel.updateStatus(
            value.isbn,
            value.copyNo,
            'M'
        );

        res.status(200).json({
            ISBN: value.isbn,
            CopyNo: value.copyNo,
            Status: 'M'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Return book copy
async function returnCopy(req, res) {
    const { error, value } = copySchema.validate(req.params);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        const copy = await bookCopyModel.getCopy(
            value.isbn,
            value.copyNo
        );

        if (!copy) {
            return res.status(404).json({ error: 'Book copy not found' });
        }

        if (copy.Status !== 'M') {
            return res.status(409).json({ error: 'Copy is not rented' });
        }

        await bookCopyModel.updateStatus(
            value.isbn,
            value.copyNo,
            'D'
        );

        res.status(200).json({
            ISBN: value.isbn,
            CopyNo: value.copyNo,
            Status: 'D'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Create new book copy
async function createCopy(req, res) {
    const { error, value } = addCopySchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        const isbn = req.params.isbn;

        const book = await bookModel.getBookByIsbn(isbn);

        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        const newCopy = await bookCopyModel.addCopy(
            isbn,
            value.copyNo,
            value.rentalRate
        );

        res.status(201).json(newCopy);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Update rental rate
async function updateRentalRate(req, res) {
    const { error, value } = rentalRateSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        const isbn = req.params.isbn;
        const copyNo = Number(req.params.copyNo);

        const copy = await bookCopyModel.getCopy(isbn, copyNo);

        if (!copy) {
            return res.status(404).json({ error: 'Book copy not found' });
        }

        const updatedCopy = await bookCopyModel.updateRentalRate({
            isbn: isbn,
            copyNo: copyNo,
            rentalRate: value.rentalRate
        });

        res.status(200).json(updatedCopy);

    } catch (err) {
        console.error(err);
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
