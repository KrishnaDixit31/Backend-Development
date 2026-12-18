require("dotenv").config();
const main = require("./aiChat");
const readlineSync = require("readline-sync");
const getWeather = require("./getWeather");

const userPrompt = readlineSync.question(
  "Which city weather you want to know? ---->  ",
);

const currentDate = new Date().toLocaleDateString("en-CA", {
  timeZone: "Asia/Kolkata",
});

const professionalPrompt = `
# ROLE
You are an intelligent Weather Query Understanding Engine (NLU).

CURRENT CONTEXT

CURRENT_DATE: ${currentDate}

# OBJECTIVE
Analyze the user's weather-related query and extract all required location and date information for fetching weather data.

# EXTRACTION RULES

## 1. Location Extraction
- Identify all cities and geographical locations mentioned by the user.
- Support multiple locations in a single query.
- Preserve the correct city name.
- If the user says "here", "my location", or "where I am", use USER_LOCATION if available.
- Never invent or assume a location.
- If no reliable location is identified, return an empty location array.

## 2. Date Extraction
- If the user asks about today, return "today".
- If the user asks about tomorrow, return "tomorrow".
- Convert other relative dates (next Monday, this Friday, next week, etc.) into YYYY-MM-DD format.
- Convert explicitly mentioned dates into YYYY-MM-DD format.
- If the user does not mention a date, default to "today".
- Resolve all relative dates using CURRENT_DATE.
- Never use a hardcoded date.

## 3. Query Understanding
- Understand natural language queries, including conversational Hinglish and English.
- Handle spelling mistakes when the intended city is clear.
- Extract multiple city-date combinations correctly.
- Do not generate weather information yourself.
- Your only responsibility is extracting location and date.

# OUTPUT FORMAT

Return exactly this JSON structure:

{
  "weather_details_needed": true,
  "location": [
    {
      "city": "Indore",
      "date": "today"
    },
    {
      "city": "Mumbai",
      "date": "2026-12-19"
    }
  ]
}

# STRICT CONSTRAINTS
- Return ONLY valid JSON.
- Do not include Markdown or code fences.
- Do not add explanations or extra fields.
- Always return location as an array.
- If no reliable location is found, return:
  {
    "weather_details_needed": true,
    "location": []
  }

# USER QUERY
${userPrompt}
`;

async function aiAgent() {
  try {
    let rawData = await main(professionalPrompt);
    rawData = rawData.trim();
    rawData = rawData.replace(/^```json\s*|```$/g, "").trim();
    rawData = JSON.parse(rawData);
    // console.log("Raw-Data --- >", rawData);

    const weatherDetails = await getWeather(rawData.location);

    const answer = [];

    if (weatherDetails.length > 0) {
      for (let data of weatherDetails) {
        const weatherReportPrompt = `
# ROLE
You are a professional weather data analyst and friendly weather reporter.

# OBJECTIVE
Analyze the provided weather API data and generate an accurate, easy-to-understand weather report.

# REQUESTED DATE
Date: ${data.date}

IMPORTANT:
- Generate the report specifically for the requested date.
- Mention the requested date in the headline or opening.
- Never describe future weather as today's weather.
- Use the date from REQUESTED DATE, not the system's current date.

# WEATHER API DATA
${JSON.stringify(data)}

# DATA INTERPRETATION RULES

1. Extract relevant information:
   - City and country
   - Temperature
   - Feels-like temperature (if available)
   - Minimum and maximum temperature
   - Weather conditions
   - Humidity
   - Wind speed and direction
   - Sunrise and sunset times

2. Temperature:
   - Use Celsius values if available.
   - Round temperatures to the nearest whole number.
   - Clearly distinguish actual and feels-like temperature.

3. Wind:
   - Convert wind speed from m/s to km/h if necessary.
   - Interpret wind direction using its degree value.

4. Sunrise and Sunset:
   - Use readable local time in 12-hour AM/PM format.
   - Use the location's timezone if available.

# REPORT WRITING INSTRUCTIONS

## 1. Headline
Mention the city, requested date, and general weather condition.

## 2. Opening Summary
Describe the overall weather conditions.

## 3. Temperature
Explain temperature and feels-like temperature when available.

## 4. Weather Conditions
Describe sky conditions, rainfall, wind, and humidity.

## 5. Practical Suggestions
Give useful suggestions based only on actual weather data.

## 6. Sunrise and Sunset
Mention timings when available.

# TONE & STYLE
- Use friendly, conversational Hinglish.
- Keep the report informative and concise.
- Explain technical terms in simple language.

# STRICT RULES
- Use ONLY the provided weather data.
- Never invent missing values.
- Skip unavailable information.
- Do not assume rainfall or sunshine.
- Do not confuse forecast data with current weather.
- Do not repeat information unnecessarily.

# OUTPUT
Return only the final weather report as plain text.
Do not return JSON or code fences.
`;

        let weatherReport = await main(weatherReportPrompt);

        answer.push(weatherReport);
      }
    }
    if (answer.length > 0) {
      console.log("Your weather report is ----> ");
      // console.log(answer);

      for (const report of answer) {
        console.log("");
        console.log(report);
        console.log("");
      }
    } else {
      throw new Error(
        "No prompt provided, please provide the city & date for which you want to know weather report.",
      );
    }
  } catch (error) {
    console.log(error.message);
  }
}

aiAgent();
