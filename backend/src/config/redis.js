const { createClient }  = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'sack-jelly-peridot-57712.db.redis.io',
        port: 16447
    }
});

module.exports = redisClient;