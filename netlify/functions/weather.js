// Proxies requests to OpenWeather so the API key stays on the server.
// Usage: /.netlify/functions/weather?endpoint=forecast&q=nashville&cnt=6
const ALLOWED_ENDPOINTS = ['weather', 'forecast'];
const ALLOWED_PARAMS = ['q', 'lat', 'lon', 'cnt'];

exports.handler = async (event) => {
	const params = event.queryStringParameters || {};

	if (!ALLOWED_ENDPOINTS.includes(params.endpoint)) {
		return { statusCode: 400, body: JSON.stringify({ message: 'Invalid endpoint' }) };
	}

	const query = new URLSearchParams({ appid: process.env.WEATHER_KEY, units: 'imperial' });
	ALLOWED_PARAMS.forEach((key) => {
		if (params[key]) query.set(key, params[key]);
	});

	try {
		const response = await fetch(`https://api.openweathermap.org/data/2.5/${params.endpoint}?${query}`);
		const body = await response.text();
		return {
			statusCode: response.status,
			headers: { 'Content-Type': 'application/json' },
			body
		};
	} catch (err) {
		return { statusCode: 502, body: JSON.stringify({ message: 'Upstream request failed' }) };
	}
};
