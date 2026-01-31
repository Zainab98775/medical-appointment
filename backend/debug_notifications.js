const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Notification = require('./src/models/Notification');
const User = require('./src/models/User');

const debugNotifications = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medical-appoint');
        console.log('CONNECTED TO DB');

        const total = await Notification.countDocuments();
        const unread = await Notification.countDocuments({ read: false });

        console.log(`TOTAL NOTIFICATIONS: ${total}`);
        console.log(`UNREAD NOTIFICATIONS: ${unread}`);

        if (unread > 0) {
            const sample = await Notification.find({ read: false }).limit(5).populate('user');
            console.log('\n--- SAMPLE UNREAD NOTIFICATIONS ---');
            sample.forEach(n => {
                console.log(`ID: ${n._id}`);
                console.log(`User ID (in doc): ${n.user?._id || n.user}`);
                console.log(`User Name: ${n.user?.name || 'N/A'}`);
                console.log(`Title: ${n.title}`);
                console.log(`Read: ${n.read}`);
                console.log('-------------------');
            });
        }

        const users = await User.find().limit(5);
        console.log('\n--- SYSTEM USERS (Sample) ---');
        users.forEach(u => {
            console.log(`ID: ${u._id}, Name: ${u.name}, Role: ${u.role}`);
        });

        process.exit(0);
    } catch (err) {
        console.error('ERROR:', err);
        process.exit(1);
    }
};

debugNotifications();
