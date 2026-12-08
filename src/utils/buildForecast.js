// Builds a One Call–shaped object ({ current, hourly, daily }) from the free
// /data/2.5/weather and /data/2.5/forecast endpoints, so components can keep
// reading the same fields. Forecast entries are 3 hours apart.
const buildForecast = (current, forecast) => {
	const hourly = forecast.list.map((item) => ({
		dt: item.dt,
		temp: item.main.temp,
		weather: item.weather
	}));

	// Group 3-hour entries by local calendar day.
	const days = {};
	forecast.list.forEach((item) => {
		const key = new Date(item.dt * 1000).toDateString();
		(days[key] = days[key] || []).push(item);
	});

	const daily = Object.values(days).map((entries) => {
		const temps = entries.map((e) => e.main.temp);
		// Use the entry closest to midday as the day's representative conditions.
		const midday = entries.reduce((best, e) =>
			Math.abs(new Date(e.dt * 1000).getHours() - 12) < Math.abs(new Date(best.dt * 1000).getHours() - 12)
				? e
				: best
		);
		const avgWind = entries.reduce((sum, e) => sum + e.wind.speed, 0) / entries.length;
		return {
			dt: midday.dt,
			temp: { day: Math.max(...temps), night: Math.min(...temps) },
			wind_speed: Math.round(avgWind * 10) / 10,
			weather: midday.weather
		};
	});

	daily[0] = { ...daily[0], sunrise: current.sys.sunrise, sunset: current.sys.sunset };

	return { current: { dt: current.dt }, hourly, daily };
};

export default buildForecast;
