require('dotenv').config();
const app = require('./src/app');
const connectToDB = require('./src/config/database');

async function startServer() {
    await connectToDB();

    app.listen(3000, () => {
        console.log('Server running on port 3000')
    })
}

startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
})