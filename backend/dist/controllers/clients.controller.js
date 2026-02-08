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
exports.getByPhone = getByPhone;
exports.create = create;
exports.update = update;
exports.remove = remove;
const clientService = __importStar(require("../services/client.service.js"));
const tenant_middleware_js_1 = require("../middleware/tenant.middleware.js");
async function getAll(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const clients = await clientService.getAllClients(businessId);
        res.json(clients);
    }
    catch (error) {
        next(error);
    }
}
async function getById(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const client = await clientService.getClientById(req.params.id, businessId);
        res.json(client);
    }
    catch (error) {
        next(error);
    }
}
async function getByPhone(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const client = await clientService.getClientByPhone(req.params.phone, businessId);
        if (!client) {
            res.status(404).json({ error: 'Client not found' });
            return;
        }
        res.json(client);
    }
    catch (error) {
        next(error);
    }
}
async function create(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const client = await clientService.createClient(req.body, businessId);
        res.status(201).json(client);
    }
    catch (error) {
        next(error);
    }
}
async function update(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const client = await clientService.updateClient(req.params.id, req.body, businessId);
        res.json(client);
    }
    catch (error) {
        next(error);
    }
}
async function remove(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        await clientService.deleteClient(req.params.id, businessId);
        res.status(204).send();
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=clients.controller.js.map