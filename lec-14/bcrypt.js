const bcrypt = require("bcrypt");

async function passwordHashing() {
  const password = "Krishna@31";

  //* Method1: In this it will automatically add salt in our password.
  //! Syntax:- const Name = await bcrypt.hash(password, rounds); // Here rounds means 2^rounds time run the algorithm of bcrypt.hash to strong the hashCode.
  //   const hashCode = await bcrypt.hash(password, 10);

  //* Method2:- Which we prefer. In this we generate salt first & than password hashCode. In rounds we mostly prefer between 10 to 12.
  //! Slat Syntax:- const Name = await bcrypt.genSalt(rounds);
  const salt = await bcrypt.genSalt(10);

  //! Hash Syntax:- const hashedValue = await bcrypt.hash(password, Name);
  const hashCode = await bcrypt.hash(password, salt);

  console.log("Hash-Code:- ", hashCode);

  const isUser = await bcrypt.compare(password, hashCode);

  console.log(`Is it original user ${isUser}`);
}

passwordHashing();

//? $2b$10$1TohYjdMXDN9VvRjYZyrJ.ak6uV0u7ElVqvqK88dt6CDs4Oa28ilW;
//! $bcryptVersion$rounds$salt(21 Characters)hashCode(31 Character Password ka).
