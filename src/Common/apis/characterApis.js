import axios from 'axios';

// Requests to /api are forwarded to https://breaking-bad-api-six.vercel.app, which does not
// allow direct calls from the browser: "proxy" in package.json (dev), vercel.json (production)
const baseURL = axios.create({

    baseURL: "/api"
});

export default baseURL;