const express = require("express");
const User = require("../Models/user");
const UserAuth = require("../Middleware/userAuth");
const allUserRouter = express.Router();

allUserRouter.get("/", UserAuth, async (req, res) => {
  try {
    const result = await User.find({});
    res.status(200).send(result);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

module.exports = allUserRouter;
