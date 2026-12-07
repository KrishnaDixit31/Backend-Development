const mongoose = require("mongoose");
const { Schema } = require("mongoose");

const userSchema = new Schema({
  firstName: {
    type: String,
    minLength: 2,
    maxLength: 20,
    required: true,
  },
  lastName: {
    type: String,
    minLength: 2,
    maxLength: 20,
  },
  age: {
    type: String,
    min: 15,
    max: 80,
    required: true,
  },
  gender: {
    type: String,
    // enum: ["male", "female", "others"],
    validate: {
      validator: function (value) {
        if (!["male", "female", "others"].includes(value)) {
          throw new Error("Invalid Gender");
        }
      },
    },
  },
  email: {
    type: String,
    required: true,
    immutable: true,
    unique: true,
  },
  password: {
    type: String,
    minLength: 6,
    maxLength: 20,
  },
  photo: {
    type: String,
    default: "This is photo url",
  },
});

const User = mongoose.model("User", userSchema, "user");

module.exports = User;
