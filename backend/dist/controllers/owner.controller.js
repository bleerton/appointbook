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
exports.login = login;
exports.getCurrentOwner = getCurrentOwner;
exports.getDashboard = getDashboard;
exports.getAllBusinesses = getAllBusinesses;
exports.getBusinessById = getBusinessById;
exports.createBusiness = createBusiness;
exports.updateBusiness = updateBusiness;
exports.toggleBusinessActive = toggleBusinessActive;
exports.deleteBusiness = deleteBusiness;
const ownerService = __importStar(require("../services/owner.service.js"));
const businessService = __importStar(require("../services/business.service.js"));
// Owner Authentication
async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        const result = await ownerService.ownerLogin({ email, password });
        res.json(result);
    }
    catch (error) {
        next(error);
    }
}
async function getCurrentOwner(req, res, next) {
    try {
        if (!req.user?.userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const owner = await ownerService.getOwnerById(req.user.userId);
        if (!owner) {
            res.status(404).json({ error: 'Owner not found' });
            return;
        }
        res.json({
            ...owner,
            role: 'OWNER',
            isOwner: true,
        });
    }
    catch (error) {
        next(error);
    }
}
// Platform Stats
async function getDashboard(_req, res, next) {
    try {
        const stats = await ownerService.getPlatformStats();
        res.json(stats);
    }
    catch (error) {
        next(error);
    }
}
// Business Management
async function getAllBusinesses(_req, res, next) {
    try {
        const businesses = await businessService.getAllBusinesses();
        res.json(businesses);
    }
    catch (error) {
        next(error);
    }
}
async function getBusinessById(req, res, next) {
    try {
        const business = await businessService.getBusinessById(req.params.id);
        res.json(business);
    }
    catch (error) {
        next(error);
    }
}
async function createBusiness(req, res, next) {
    try {
        // Check if admin details are provided
        if (req.body.adminEmail && req.body.adminPassword && req.body.adminName) {
            const business = await businessService.createBusinessWithAdmin(req.body);
            res.status(201).json(business);
        }
        else {
            const business = await businessService.createBusiness(req.body);
            res.status(201).json(business);
        }
    }
    catch (error) {
        next(error);
    }
}
async function updateBusiness(req, res, next) {
    try {
        const business = await businessService.updateBusiness(req.params.id, req.body);
        res.json(business);
    }
    catch (error) {
        next(error);
    }
}
async function toggleBusinessActive(req, res, next) {
    try {
        const { isActive } = req.body;
        const business = await businessService.toggleBusinessActive(req.params.id, isActive);
        res.json(business);
    }
    catch (error) {
        next(error);
    }
}
async function deleteBusiness(req, res, next) {
    try {
        await businessService.deleteBusiness(req.params.id);
        res.status(204).send();
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=owner.controller.js.map