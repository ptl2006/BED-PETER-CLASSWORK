const model = require('../models/authorModel.js');

function getAll(req, res) {
    // logic to handle the retrieval of all Author records
    try{
        const result = await model.getAll();

        res.status(200).json(result.recordset);
    }
    catch(error) {
        res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = {
    getAll
};