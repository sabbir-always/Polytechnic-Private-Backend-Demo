export const corsConfiguration = {
    origin: (origin, callback) => {
        const allowedOrigins = ['http://localhost:5173', 'https://polytechnic-private-home.vercel.app', 'https://polytechnic-private-home.netlify.app'];
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['Content-Range', 'X-Content-Range']
};

export const compressionConfig = {
    threshold: '1kb', level: 6,
    filter: (req, res) => {
        if (req.headers['x-no-compression']) { return false };
        const contentType = res.getHeader('Content-Type');
        if (!contentType) return false;

        const compressibleTypes = ['application/json', 'application/javascript', 'application/xml', 'text/html', 'text/css', 'text/plain', 'text/xml'];
        return compressibleTypes.some(type => contentType.includes(type));
    }
}

export const createFormattedDate = (date) => {
    const now = date ? new Date(date) : new Date();
    return date ? now.toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "2-digit", month: "2-digit", year: "numeric" }) : null;
};