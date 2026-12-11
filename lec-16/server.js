const express = require("express");
const app = express();
const User = require("./Models/user");
const main = require("./mongoose");
const validator = require("./utils/validateUser");
const bcrypt = require("bcrypt");
const cookiesParse = require("cookie-parser");
const jwt = require("jsonwebtoken");
const UserAuth = require("./Middleware/userAuth");

app.use(express.json());

//* How to parse cookie.
app.use(cookiesParse());

app.post("/register", async (req, res) => {
  try {
    validator(req.body);

    req.body.password = await bcrypt.hash(req.body.password, 10);

    await User.create(req.body);
    res.status(200).send("Data Created Successfully");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.post("/login", async (req, res) => {
  try {
    const person = await User.findById(req.body._id);
    const matchPass = await bcrypt.compare(req.body.password, person.password);
    const matchEmail = req.body.email === person.email;

    if (!matchPass || !matchEmail) {
      throw new Error("Invalid Email & Password");
    }

    //* How to use JWT.
    const jwtToken = jwt.sign({ email: person.email }, "krishna31", {
      expiresIn: "10m",
    });

    //* How to send cookie.
    // res.cookie("token", "asjoaugaubalhwuhdaisbncxkas");
    res.cookie("token", jwtToken);

    res.status(200).send("Welcome, you're logged in");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.get("/info", UserAuth, async (req, res) => {
  try {
    // const payload = jwt.verify(req.cookies.token, "krishna31");
    // console.log(req.cookies);
    const result = await User.find({});
    res.status(200).send(result);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.get("/profile", UserAuth, async (req, res) => {
  try {
    //* How to verify.
    // const payload = jwt.verify(req.cookies.token, "krishna31");

    const profile = await User.findOne({ email: req.email });
    res.status(200).send(profile);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.delete("/info/:id", UserAuth, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).send("Deleted Successfully");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.patch("/info", UserAuth, async (req, res) => {
  try {
    const { _id, ...data } = req.body;
    await User.findByIdAndUpdate(_id, data, { runValidators: true });
    res.status(200).send("Updated Successfully");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

main()
  .then(() => {
    console.log("Connected to DB");
    app.listen(3000, () => {
      console.log("Server is running on port no. 3000");
    });
  })
  .catch((err) => console.log(err));
