import { error } from "console";
import fs from "fs";
import readline from "readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const createFile = () => {
  rl.question("Enter file name: ", (fileName) => {
    rl.question("Enter file content: ", (content) => {
      fs.writeFile(`${fileName}.txt`, content, (err) => {
        if (err) console.error(err);
        else {
          console.log(`File "${fileName}.txt" created successfully!`);
        }
      });
      rl.close();
    });
  });
};

createFile();
