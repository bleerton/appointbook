"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.csrfProtection = void 0;
const csurf_1 = __importDefault(require("csurf"));
let csrfProtection;
// Only enable CSRF in production; in development it's optional for easier testing
if (process.env.NODE_ENV === 'production') {
    const csrfMiddleware = (0, csurf_1.default)({
        cookie: {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
        },
    });
    exports.csrfProtection = csrfProtection = csrfMiddleware;
}
else {
    // In development, create a mock CSRF middleware that allows requests
    // This makes testing easier while keeping CSRF infrastructure in place
    exports.csrfProtection = csrfProtection = (req, _res, next) => {
        // Generate a mock CSRF token for development
        req.csrfToken = () => 'dev-csrf-token-' + Math.random().toString(36).substr(2, 9);
        next();
    };
}
//# sourceMappingURL=csrf.js.map