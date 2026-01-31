const mongoose = require('mongoose');
require('dotenv').config();

const email = process.argv[2];

if (!email) {
    console.error('Usage: node promote_admin.js <email>');
    process.exit(1);
}

const promote = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to database');

        const User = mongoose.model('User', new mongoose.Schema({
            email: String,
            role: String
        }));

        const user = await User.findOneAndUpdate(
            { email: email.toLowerCase() },
            { role: 'admin' },
            { new: true }
        );

        if (!user) {
            console.error(`User with email ${email} not found`);
            process.exit(1);
        }

        console.log(`Success! User ${user.email} is now an admin.`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

promote();
