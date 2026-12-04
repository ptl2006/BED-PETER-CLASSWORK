const authorModel = require('../models/authorModel');

// Get all authors
const getAll = async (req, res) => {
    try {
        const authors = await authorModel.getAll();

        res.status(200).json(authors);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve authors' });
    }
};

module.exports = {
    getAll
};