const express = require("express");
const main = require("./mongoose");
require("dotenv").config();
const cookiesParse = require("cookie-parser");
const userRouter = require("./routes/user");
const authRouter = require("./routes/Auth");
const allUserRouter = require("./routes/allUser");
const redisClient = require("./config/redis");
const rateLimiter = require("./ratelimiter/slidingWindowRateLimiter");

const app = express();

app.use(express.json());
app.use(cookiesParse());

app.use(rateLimiter);

app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/data", allUserRouter);

const startServer = async () => {
  try {
    Promise.all([redisClient.connect(), main()]);
    console.log("Connected to DB");

    app.listen(Number(process.env.PORT), () => {
      console.log(`Server is running on port no. ${process.env.PORT}`);
    });
  } catch (error) {
    console.log(error.message);
  }
};

startServer();
