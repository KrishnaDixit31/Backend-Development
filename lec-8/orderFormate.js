const express = require("express");
const app = express();
const port = 4000;

/* There are multiple ways to write route handlers.
? 1. app.use(route, routeHandler1, routeHandler2, routeHandler3, routeHandler4);
? 2. app.use(route, [routeHandler1, routeHandler2, routeHandler3, routeHandler4]);
? 3. app.use(route, routeHandler1, [routeHandler2, routeHandler3], routeHandler4);
? 4. app.use(route, routeHandler1); app.use(route, routeHandler2); app.use(route, routeHandler3); app.use(route, routeHandler4);)
*/

app.use(
  "/user",
  (req, res, next) => {
    console.log("First");
    next(); // This will call the next middleware or route handler.
    console.log("Seventh");
  },
  (req, res, next) => {
    console.log("Second");
    next();
    console.log("Sixth");
  },
  (req, res, next) => {
    console.log("Third");
    next();
    console.log("Fifth");
  },
  (req, res) => {
    console.log("Fourth");
    res.send("Request handler called");
  },
);

app.listen(port, () => {
  console.log(`Server running on port no. ${port}`);
});
