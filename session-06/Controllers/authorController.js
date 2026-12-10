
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

// Get author by ID
const getById = async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    try {
        const author = await authorModel.getById(id);

        if (!author) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(author);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Create a new author
const create = async (req, res) => {
    const { id, name } = req.body;

    try {
        const newAuthor = await authorModel.create(id, name);

        res.status(201).json(newAuthor);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Update author name
const update = async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    const { name } = req.body;

    try {
        const updated = await authorModel.update(id, name);

        if (!updated) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json({
            AuthorID: id,
            Name: name
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Delete author
const remove = async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    try {
        const deleted = await authorModel.remove(id);

        if (!deleted) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
