const redis = require("redis");

//* How to create Redis
const redisClient = redis.createClient({
  username: "default",
  password: process.env.REDIS_Pass,
  socket: {
    host: process.env.REDIS_KEY,
    port: process.env.REDIS_PORT,
  },
});

module.exports = redisClient;
