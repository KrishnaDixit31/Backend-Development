const validator = require("validator");

function validate(data) {
  const mandatoryField = ["firstName", "age", "email"];
  // const isAllowed = Object.keys(req.body).every(task => mandatoryField.includes(task));
  const isAllowed = mandatoryField.every((task) =>
    Object.keys(data).includes(task),
  );

  if (!isAllowed) {
    throw new Error("Missing some required information");
  }

  const validEmail = validator.isEmail(data.email);
  if (!validEmail) {
    throw new Error("Invalid credentials");
  }

  const validPassword = validator.isStrongPassword(data.password);
  if (!validPassword) {
    throw new Error("Invalid credentials");
  }

  if (data.firstName.length <= 2 || data.firstName.length > 20) {
    throw new Error("Your First Name is either big or too short.");
  }
}

module.exports = validate;
