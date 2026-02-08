"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
exports.createError = createError;
exports.notFound = notFound;
exports.badRequest = badRequest;
exports.unauthorized = unauthorized;
exports.forbidden = forbidden;
function errorHandler(err, _req, res, _next) {
    console.error('Error:', err.message);
    const statusCode = 'statusCode' in err ? err.statusCode : 500;
    const message = err.message || 'Internal Server Error';
    res.status(statusCode).json({
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
}
function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}
function notFound(message = 'Resource not found') {
    return createError(message, 404);
}
function badRequest(message = 'Bad request') {
    return createError(message, 400);
}
function unauthorized(message = 'Unauthorized') {
    return createError(message, 401);
}
function forbidden(message = 'Forbidden') {
    return createError(message, 403);
}
//# sourceMappingURL=errorHandler.js.map