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
exports.getAvailable = getAvailable;
exports.checkAvailability = checkAvailability;
const slotService = __importStar(require("../services/slot.service.js"));
async function getAvailable(req, res, next) {
    try {
        const { date, serviceId, days, businessId: queryBusinessId } = req.query;
        if (!date) {
            res.status(400).json({ error: 'Date parameter is required' });
            return;
        }
        // For authenticated users, use their businessId; for public access, require it in query
        let businessId;
        if (req.user?.businessId) {
            businessId = req.user.businessId;
        }
        else if (queryBusinessId) {
            businessId = queryBusinessId;
        }
        else {
            res.status(400).json({ error: 'Business ID is required' });
            return;
        }
        const slots = await slotService.getAvailableSlots({
            date: date,
            serviceId: serviceId,
            days: days ? parseInt(days, 10) : 1,
        }, businessId);
        res.json(slots);
    }
    catch (error) {
        next(error);
    }
}
async function checkAvailability(req, res, next) {
    try {
        const { date, startTime, duration, businessId: queryBusinessId } = req.query;
        if (!date || !startTime || !duration) {
            res.status(400).json({
                error: 'Date, startTime, and duration parameters are required',
            });
            return;
        }
        // For authenticated users, use their businessId; for public access, require it in query
        let businessId;
        if (req.user?.businessId) {
            businessId = req.user.businessId;
        }
        else if (queryBusinessId) {
            businessId = queryBusinessId;
        }
        else {
            res.status(400).json({ error: 'Business ID is required' });
            return;
        }
        const available = await slotService.isSlotAvailable(date, startTime, parseInt(duration, 10), businessId);
        res.json({ available });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=slots.controller.js.map