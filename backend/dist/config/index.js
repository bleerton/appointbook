"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
// Validate required environment variables
function validateConfig() {
    const nodeEnv = process.env.NODE_ENV || 'development';
    const jwtSecret = process.env.JWT_SECRET;
    // In production, JWT_SECRET must be set and not be default
    if (nodeEnv === 'production') {
        if (!jwtSecret || jwtSecret === 'default-secret-change-me') {
            throw new Error('FATAL: JWT_SECRET is not set or is using default value. Please set a strong JWT_SECRET in production.');
        }
        if (!process.env.DATABASE_URL) {
            throw new Error('FATAL: DATABASE_URL is not set in production');
        }
    }
    return {
        jwtSecret: jwtSecret || 'default-secret-change-me',
        nodeEnv,
    };
}
const validated = validateConfig();
exports.config = {
    port: parseInt(process.env.PORT || '3001', 10),
    nodeEnv: validated.nodeEnv,
    jwtSecret: validated.jwtSecret,
    jwtExpiresIn: '15m', // Short-lived access tokens (15 minutes)
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    ownerAllowedIps: process.env.OWNER_ALLOWED_IPS
        ? process.env.OWNER_ALLOWED_IPS.split(',').map((ip) => ip.trim())
        : [],
    // Business settings
    business: {
        name: 'Medical Clinic',
        workingHours: {
            start: '09:00',
            end: '18:00',
        },
        lunchBreak: {
            start: '13:00',
            end: '14:00',
        },
        slotDuration: 30, // minutes
        bufferTime: 5, // minutes between appointments
        workingDays: [1, 2, 3, 4, 5], // Monday to Friday (0 = Sunday)
    },
};
//# sourceMappingURL=index.js.map