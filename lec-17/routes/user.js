const express = require("express");
const User = require("../Models/user");
const UserAuth = require("../Middleware/userAuth");
const userRouter = express.Router();

userRouter.get("/", UserAuth, async (req, res) => {
  try {
    const profile = await User.findOne({ email: req.email });
    res.status(200).send(profile);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

userRouter.delete("/:id", UserAuth, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).send("Deleted Successfully");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

userRouter.patch("/", UserAuth, async (req, res) => {
  try {
    const { _id, ...data } = req.body;
    await User.findByIdAndUpdate(_id, data, { runValidators: true });
    res.status(200).send("Updated Successfully");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

module.exports = userRouter;
