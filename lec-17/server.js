const express = require("express");
const main = require("./mongoose");
require("dotenv").config();
const cookiesParse = require("cookie-parser");
const userRouter = require("./routes/user");
const authRouter = require("./routes/Auth");
const allUserRouter = require("./routes/allUser");

const app = express();

app.use(express.json());

//* How to parse cookie.
app.use(cookiesParse());

app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/data", allUserRouter);

main()
  .then(() => {
    console.log("Connected to DB");
    app.listen(Number(process.env.PORT), () => {
      console.log(`Server is running on port no. ${process.env.PORT}`);
    });
  })
  .catch((err) => console.log(err));
