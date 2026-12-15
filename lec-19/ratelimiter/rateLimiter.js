const redisClient = require("../config/redis");

const rateLimiter = async (req, res, next) => {
  try {
    const ip = req.ip;
    console.log(ip);

    //* Logic to create Ratelimiter.
    const number_of_req = await redisClient.incr(ip); // It will automatically attach count with ip address, & if same ip comes than automatically increment count.
    console.log(number_of_req);

    if (number_of_req > 10) {
      throw new Error("Request Limit Exceeded");
    }

    if (number_of_req == 1) await redisClient.expire(3600); // Here time in seconds.

    next();
  } catch (error) {
    res.status(500).send(error.message);
  }
};

module.exports = rateLimiter;
