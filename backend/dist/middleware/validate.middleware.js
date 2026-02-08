"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = validateRequest;
const zod_1 = require("zod");
function validateRequest(schema) {
    return async (req, res, next) => {
        try {
            // Validate the request body against the schema
            const validatedData = await schema.parseAsync(req.body);
            // Replace body with validated data
            req.body = validatedData;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const formattedErrors = error.errors.map((err) => ({
                    path: err.path.join('.'),
                    message: err.message,
                }));
                return res.status(400).json({
                    error: 'Invalid request data',
                    details: formattedErrors,
                });
            }
            // Unknown error
            return res.status(500).json({
                error: 'Validation error',
            });
        }
    };
}
//# sourceMappingURL=validate.middleware.js.map