"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.appointmentsRoutes = void 0;
const express_1 = require("express");
const appointmentsController = __importStar(require("../controllers/appointments.controller.js"));
const auth_js_1 = require("../middleware/auth.js");
const validate_js_1 = require("../middleware/validate.js");
const rateLimiter_js_1 = require("../middleware/rateLimiter.js");
const router = (0, express_1.Router)();
exports.appointmentsRoutes = router;
// Client-facing routes (no auth required - for WhatsApp)
router.post('/book', rateLimiter_js_1.bookingLimiter, (0, validate_js_1.validate)(validate_js_1.bookingSchema), appointmentsController.book);
router.get('/client/:phone', appointmentsController.getClientAppointments);
router.post('/cancel-client', appointmentsController.cancelByClient);
router.post('/reschedule-client', appointmentsController.rescheduleByClient);
// Admin routes (auth required)
router.get('/', auth_js_1.authenticate, appointmentsController.getAll);
router.get('/pending', auth_js_1.authenticate, appointmentsController.getPending);
router.get('/:id', auth_js_1.authenticate, appointmentsController.getById);
router.post('/', auth_js_1.authenticate, (0, validate_js_1.validate)(validate_js_1.appointmentSchema), appointmentsController.create);
router.put('/:id', auth_js_1.authenticate, appointmentsController.update);
router.delete('/:id', auth_js_1.authenticate, appointmentsController.cancel);
// Approval routes
router.post('/:id/approve', auth_js_1.authenticate, appointmentsController.approve);
router.post('/:id/reject', auth_js_1.authenticate, appointmentsController.reject);
//# sourceMappingURL=appointments.routes.js.map