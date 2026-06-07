// Load environment variables from the private .env file
require('dotenv').config();

const mongoose = require('mongoose');

// Connect to MongoDB Atlas using the MONGO_URI environment variable
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

// Log connection success or errors for debugging
const db = mongoose.connection;
db.on('error', (error) => console.error('MongoDB connection error:', error));
db.once('open', () => console.log('Connected to MongoDB Atlas successfully.'));

// Define the Person schema with the requested fields and basic validation
const personSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    age: Number,
    favoriteFoods: {
        type: [String],
        default: [],
    },
});

// Create the Person model from the schema
const Person = mongoose.model('Person', personSchema);

/**
 * Create and save a single person document.
 */
const createAndSavePerson = (done) => {
    const janeDoe = new Person({
        name: 'Jane Doe',
        age: 28,
        favoriteFoods: ['pizza', 'pasta'],
    });

    janeDoe.save((err, data) => {
        if (err) return done(err);
        return done(null, data);
    });
};

/**
 * Create many people using Model.create().
 */
const createManyPeople = (arrayOfPeople, done) => {
    Person.create(arrayOfPeople, (err, people) => {
        if (err) return done(err);
        return done(null, people);
    });
};

/**
 * Find all people with the given name.
 */
const findPeopleByName = (personName, done) => {
    Person.find({ name: personName }, (err, people) => {
        if (err) return done(err);
        return done(null, people);
    });
};

/**
 * Find one person by a favorite food.
 */
const findOneByFood = (food, done) => {
    Person.findOne({ favoriteFoods: food }, (err, person) => {
        if (err) return done(err);
        return done(null, person);
    });
};

/**
 * Find a person by _id.
 */
const findPersonById = (personId, done) => {
    Person.findById(personId, (err, person) => {
        if (err) return done(err);
        return done(null, person);
    });
};

/**
 * Find a person by _id, add hamburger to favoriteFoods, then save.
 */
const findEditThenSave = (personId, done) => {
    Person.findById(personId, (err, person) => {
        if (err) return done(err);
        if (!person) return done(new Error('Person not found'));

        person.favoriteFoods.push('hamburger');
        person.save((saveErr, updatedPerson) => {
            if (saveErr) return done(saveErr);
            return done(null, updatedPerson);
        });
    });
};

/**
 * Find one person by name and update their age to 20.
 */
const findAndUpdate = (personName, done) => {
    Person.findOneAndUpdate(
        { name: personName },
        { age: 20 },
        { new: true },
        (err, updatedPerson) => {
            if (err) return done(err);
            return done(null, updatedPerson);
        }
    );
};

/**
 * Delete one person by _id.
 */
const removeById = (personId, done) => {
    Person.findByIdAndRemove(personId, (err, removedPerson) => {
        if (err) return done(err);
        return done(null, removedPerson);
    });
};

/**
 * Remove all people named Mary.
 */
const removeManyPeople = (done) => {
    Person.remove({ name: 'Mary' }, (err, result) => {
        if (err) return done(err);
        return done(null, result);
    });
};

/**
 * Chain query helpers: find people who like burritos, sort, limit, hide age.
 */
const queryChain = (done) => {
    Person.find({ favoriteFoods: 'burritos' })
        .sort({ name: 1 })
        .limit(2)
        .select('-age')
        .exec((err, people) => {
            if (err) return done(err);
            return done(null, people);
        });
};

// Export helper functions for external use or testing.
module.exports = {
    Person,
    createAndSavePerson,
    createManyPeople,
    findPeopleByName,
    findOneByFood,
    findPersonById,
    findEditThenSave,
    findAndUpdate,
    removeById,
    removeManyPeople,
    queryChain,
};
