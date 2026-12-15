const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const jwt = require("jsonwebtoken");

const userSchema = new Schema(
  {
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
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      require: true,
    },
    photo: {
      type: String,
      default: "This is photo url",
    },
  },
  { timestamps: true },
); // It automatically adds createdAt & updatedAT key & value as time in which the operation is perform.

//* How to create methods?
//! Syntax:- userSchema.methods.functionName= function(){ // Code Here };
userSchema.methods.getJwt = function () {
  const jwtToken = jwt.sign({ email: this.email }, process.env.SECRET_KEY, {
    expiresIn: "10m",
  });
  return jwtToken;
};

const User = mongoose.model("User", userSchema, "user");

module.exports = User;
