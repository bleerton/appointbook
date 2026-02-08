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
exports.ownerRoutes = void 0;
const express_1 = require("express");
const ownerController = __importStar(require("../controllers/owner.controller.js"));
const auth_js_1 = require("../middleware/auth.js");
const owner_middleware_js_1 = require("../middleware/owner.middleware.js");
const router = (0, express_1.Router)();
exports.ownerRoutes = router;
// Public routes (owner login)
router.post('/login', ownerController.login);
// Protected routes (require owner authentication)
router.get('/me', auth_js_1.authenticate, owner_middleware_js_1.requireOwner, ownerController.getCurrentOwner);
router.get('/dashboard', auth_js_1.authenticate, owner_middleware_js_1.requireOwner, ownerController.getDashboard);
// Business management routes
router.get('/businesses', auth_js_1.authenticate, owner_middleware_js_1.requireOwner, ownerController.getAllBusinesses);
router.get('/businesses/:id', auth_js_1.authenticate, owner_middleware_js_1.requireOwner, ownerController.getBusinessById);
router.post('/businesses', auth_js_1.authenticate, owner_middleware_js_1.requireOwner, ownerController.createBusiness);
router.put('/businesses/:id', auth_js_1.authenticate, owner_middleware_js_1.requireOwner, ownerController.updateBusiness);
router.patch('/businesses/:id/toggle', auth_js_1.authenticate, owner_middleware_js_1.requireOwner, ownerController.toggleBusinessActive);
router.delete('/businesses/:id', auth_js_1.authenticate, owner_middleware_js_1.requireOwner, ownerController.deleteBusiness);
//# sourceMappingURL=owner.routes.js.map