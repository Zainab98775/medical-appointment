const mongoose = require('mongoose');
require('dotenv').config();

const mongoURI = process.env.MONGODB_URI;

const checkDB = async () => {
    try {
        await mongoose.connect(mongoURI);
        console.log('Connected to DB');

        const User = mongoose.model('User', new mongoose.Schema({}));
        const Doctor = mongoose.model('Doctor', new mongoose.Schema({}));
        const Appointment = mongoose.model('Appointment', new mongoose.Schema({}));

        const user = await mongoose.connection.db.collection('users').findOne();
        const doctor = await mongoose.connection.db.collection('doctors').findOne();
        const appointment = await mongoose.connection.db.collection('appointments').findOne();

        console.log('Sample User:', JSON.stringify(user, null, 2));
        console.log('Sample Doctor:', JSON.stringify(doctor, null, 2));
        console.log('Sample Appointment:', JSON.stringify(appointment, null, 2));

        const doctors = await mongoose.connection.db.collection('doctors').find().toArray();
        console.log(`Doctor User IDs: ${doctors.map(d => d.user)}`);

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkDB();
