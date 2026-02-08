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
exports.getByDay = getByDay;
exports.create = create;
exports.update = update;
exports.remove = remove;
exports.setDaySchedule = setDaySchedule;
exports.setWeekSchedule = setWeekSchedule;
exports.initializeDefault = initializeDefault;
const workPeriodService = __importStar(require("../services/workPeriod.service.js"));
const tenant_middleware_js_1 = require("../middleware/tenant.middleware.js");
async function getAll(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const workPeriods = await workPeriodService.getWorkPeriods(businessId);
        res.json(workPeriods);
    }
    catch (error) {
        next(error);
    }
}
async function getByDay(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const dayOfWeek = parseInt(req.params.day, 10);
        const workPeriods = await workPeriodService.getWorkPeriodsByDay(businessId, dayOfWeek);
        res.json(workPeriods);
    }
    catch (error) {
        next(error);
    }
}
async function create(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const workPeriod = await workPeriodService.createWorkPeriod(req.body, businessId);
        res.status(201).json(workPeriod);
    }
    catch (error) {
        next(error);
    }
}
async function update(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const { id } = req.params;
        const workPeriod = await workPeriodService.updateWorkPeriod(id, req.body, businessId);
        res.json(workPeriod);
    }
    catch (error) {
        next(error);
    }
}
async function remove(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const { id } = req.params;
        await workPeriodService.deleteWorkPeriod(id, businessId);
        res.status(204).send();
    }
    catch (error) {
        next(error);
    }
}
async function setDaySchedule(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const dayOfWeek = parseInt(req.params.day, 10);
        const { periods } = req.body;
        const workPeriods = await workPeriodService.setDaySchedule(dayOfWeek, periods, businessId);
        res.json(workPeriods);
    }
    catch (error) {
        next(error);
    }
}
async function setWeekSchedule(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const { schedule } = req.body;
        const workPeriods = await workPeriodService.setWeekSchedule(schedule, businessId);
        res.json(workPeriods);
    }
    catch (error) {
        next(error);
    }
}
async function initializeDefault(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const workPeriods = await workPeriodService.initializeDefaultSchedule(businessId);
        res.json(workPeriods);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=workPeriod.controller.js.map