const express = require("express");
const User = require("../Models/user");
const validator = require("../utils/validateUser");
const bcrypt = require("bcrypt");
const authRouter = express.Router();

authRouter.post("/register", async (req, res) => {
  try {
    validator(req.body);

    req.body.password = await bcrypt.hash(req.body.password, 10);

    await User.create(req.body);
    res.status(200).send("Data Created Successfully");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const person = await User.findById(req.body._id);
    const matchPass = await bcrypt.compare(req.body.password, person.password);
    const matchEmail = req.body.email === person.email;

    if (!matchPass || !matchEmail) {
      throw new Error("Invalid Email & Password");
    }

    //* How to send cookie.
    res.cookie("token", person.getJwt());

    res.status(200).send("Welcome, you're logged in");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

authRouter.post("/logout", async (req, res) => {
  try {
    //* Method1:- Send a dummy token.
    // res.cookie("token", "nsnsdicndscscaissais");

    //* Method2:- Set instant expire on cookie
    res.cookie("token", null, { expires: new Date(Date.now()) });
    res.status(200).send("Logout Successfully");
  } catch (error) {
    req.status(500).send(error.message);
  }
});

module.exports = authRouter;
