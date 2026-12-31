import chalk from "chalk";
import readline from "readline/promises";
import "dotenv/config";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const getWeather = async (city) => {
  try {
    const res = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=${process.env.API_KEY}&q=${city}`,
    );
    if (!res.ok) {
      throw new Error("City not found. Please check the city name.");
    }
    const data = await res.json();
    // console.log(data);
    console.log(chalk.red("hii"));

    console.log(`\nWeather Information:`);
    console.log(`City: ${chalk.green(data.location.name)}`);
    console.log(`Country: ${chalk.green(data.location.country)}`);
    console.log(`Temperature: ${chalk.green(data.current.temp_c)}°C`);
    console.log(`Humidity: ${chalk.green(data.current.humidity)}%`);
    console.log(`Wind Speed: ${chalk.green(data.current.wind_kph)} km/h`);
    console.log(
      `Weather Condition: ${chalk.green(data.current.condition.text)}`,
    );
  } catch (error) {
    console.log(error);
  }
};

const city = await rl.question("Enter the city name: ");
await getWeather(city);
rl.close();
