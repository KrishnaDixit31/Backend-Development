const crypto = require("crypto");
const redisClient = require("../config/redis");

const windowSize = 20; // Expire time TTL (Total Time to Leave).
const maxRequests = 5;

const rateLimiter = async (req, res, next) => {
  try {
    const key = `IP:req.ip`;
    const currentTime = Date.now() / 1000; // To calculate current time in seconds when request hits.
    const windowTime = currentTime - windowSize; // Previous window-size always.

    //* To delete the data/request or value inside the sorted set which is not inside window size (window-size always).
    await redisClient.zRemRangeByScore(key, 0, windowTime);

    //* To know the total number of data/request or values inside sorted set.
    const numberOfReq = await redisClient.zCard(key);
    console.log(numberOfReq);

    if (numberOfReq >= maxRequests) {
      throw new Error("APi request limit exceeded");
    }

    //8 To generate random number using crypto library.
    const randomNumber = crypto.randomInt(1, 1000000);

    //* To store/add data/request in a sorted set.
    await redisClient.zAdd(key, [
      { score: currentTime, value: `${currentTime}:${randomNumber}` },
    ]);

    await redisClient.expire(key, windowSize);

    next();
  } catch (error) {
    res.status(500).send(error.message);
  }
};

module.exports = rateLimiter;
