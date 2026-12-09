
const mongoose = require('mongoose');

const workSchema = new mongoose.Schema({
    work: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model('work', workSchema);
