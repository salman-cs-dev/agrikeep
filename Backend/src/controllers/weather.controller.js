const { Farmer } = require("../models")
const { response } = require("../utils/helpers");

const WEATHER_API_URL = "https://api.weatherapi.com/v1/current.json";

module.exports = {
  getTodayWeather: async (req, res) => {
    const FarmerId = req.farmer.id;

    const farmer = await Farmer.findById( FarmerId )

    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    const city = farmer.location?.label;

    if (!city) {
      return response.fail(res, "Set your location in profile settings to see weather", 400);
    }

    const apiKey = process.env.WEATHER_API_KEY;

    if (!apiKey) {
      return response.fail(res, "Weather service is not configured", 500);
    }

    const query = encodeURIComponent(`${city}, Pakistan`);
    const url = `${WEATHER_API_URL}?key=${apiKey}&q=${query}&aqi=no`;

    let responseApi;
    let data;

    try {
      responseApi = await fetch(url);
      data = await responseApi.json();
    } catch (error) {
      return response.fail(res, "Failed to fetch weather data. Please try again later.", 502);
    }

    if (!responseApi.ok) {
      return response.fail(res, data?.error?.message || "Failed to fetch weather", 502);
    }

    const current = data?.current;

    if (!current) {
      return response.fail(res, "Invalid weather data received", 502);
    }

    return response.success(res, "Weather fetched successfully", 200, {
      weather: {
        temperature: Math.round(Number(current.temp_c) || 0),
        feelsLike: Math.round(Number(current.feelslike_c) || 0),
        humidity: Math.round(Number(current.humidity) || 0),
        windSpeedKmh: Math.round(Number(current.wind_kph) || 0),
      },
    });
  },

}