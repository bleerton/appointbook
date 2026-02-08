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
exports.getAll = getAll;
exports.getById = getById;
exports.create = create;
exports.update = update;
exports.cancel = cancel;
exports.book = book;
exports.getClientAppointments = getClientAppointments;
exports.cancelByClient = cancelByClient;
exports.rescheduleByClient = rescheduleByClient;
exports.getPending = getPending;
exports.approve = approve;
exports.reject = reject;
const appointmentService = __importStar(require("../services/appointment.service.js"));
const tenant_middleware_js_1 = require("../middleware/tenant.middleware.js");
async function getAll(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const { date, status, clientId } = req.query;
        const appointments = await appointmentService.getAllAppointments(businessId, {
            date: date,
            status: status,
            clientId: clientId,
        });
        res.json(appointments);
    }
    catch (error) {
        next(error);
    }
}
async function getById(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const appointment = await appointmentService.getAppointmentById(req.params.id, businessId);
        res.json(appointment);
    }
    catch (error) {
        next(error);
    }
}
async function create(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const appointment = await appointmentService.createAppointment(req.body, businessId, req.user?.userId);
        res.status(201).json(appointment);
    }
    catch (error) {
        next(error);
    }
}
async function update(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const appointment = await appointmentService.updateAppointment(req.params.id, req.body, businessId);
        res.json(appointment);
    }
    catch (error) {
        next(error);
    }
}
async function cancel(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const appointment = await appointmentService.cancelAppointment(req.params.id, businessId);
        res.json(appointment);
    }
    catch (error) {
        next(error);
    }
}
// Client-facing endpoints (for WhatsApp) - businessId comes from request body or query
async function book(req, res, next) {
    try {
        const businessId = req.body.businessId || req.query.businessId;
        if (!businessId) {
            res.status(400).json({ error: 'Business ID is required' });
            return;
        }
        const appointment = await appointmentService.bookAppointment(req.body, businessId);
        res.status(201).json(appointment);
    }
    catch (error) {
        next(error);
    }
}
async function getClientAppointments(req, res, next) {
    try {
        const businessId = req.query.businessId;
        if (!businessId) {
            res.status(400).json({ error: 'Business ID is required' });
            return;
        }
        const appointments = await appointmentService.getClientAppointments(req.params.phone, businessId);
        res.json(appointments);
    }
    catch (error) {
        next(error);
    }
}
async function cancelByClient(req, res, next) {
    try {
        const { phone, appointmentId, businessId } = req.body;
        if (!businessId) {
            res.status(400).json({ error: 'Business ID is required' });
            return;
        }
        const appointment = await appointmentService.cancelClientAppointment(phone, appointmentId, businessId);
        res.json(appointment);
    }
    catch (error) {
        next(error);
    }
}
async function rescheduleByClient(req, res, next) {
    try {
        const { phone, appointmentId, date, startTime, businessId } = req.body;
        if (!businessId) {
            res.status(400).json({ error: 'Business ID is required' });
            return;
        }
        const appointment = await appointmentService.rescheduleClientAppointment(phone, appointmentId, date, startTime, businessId);
        res.json(appointment);
    }
    catch (error) {
        next(error);
    }
}
// Get pending appointments for approval
async function getPending(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const appointments = await appointmentService.getPendingAppointments(businessId);
        res.json(appointments);
    }
    catch (error) {
        next(error);
    }
}
// Approve an appointment
async function approve(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const { customDuration } = req.body;
        const appointment = await appointmentService.approveAppointment(req.params.id, businessId, customDuration);
        res.json(appointment);
    }
    catch (error) {
        next(error);
    }
}
// Reject an appointment
async function reject(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const { reason } = req.body;
        const appointment = await appointmentService.rejectAppointment(req.params.id, businessId, reason);
        res.json(appointment);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=appointments.controller.js.map