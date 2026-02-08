import { Response, NextFunction } from 'express';
import * as clientService from '../services/client.service.js';
import { AuthRequest } from '../types/index.js';
import { getBusinessId } from '../middleware/tenant.middleware.js';
import { parsePaginationParams, buildPaginatedResponse } from '../utils/pagination.js';

export async function getAll(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const { search } = req.query;
    const paginationParams = parsePaginationParams(req.query as any);
    const { data, total } = await clientService.getAllClients(businessId, {
      search: search as string,
      page: paginationParams.page,
      limit: paginationParams.limit,
    });
    res.json(buildPaginatedResponse(data, total, paginationParams));
  } catch (error) {
    next(error);
  }
}

export async function getById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const client = await clientService.getClientById(req.params.id, businessId);
    res.json(client);
  } catch (error) {
    next(error);
  }
}

export async function getByPhone(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const client = await clientService.getClientByPhone(req.params.phone, businessId);
    if (!client) {
      res.status(404).json({ error: 'Client not found' });
      return;
    }
    res.json(client);
  } catch (error) {
    next(error);
  }
}

export async function create(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const client = await clientService.createClient(req.body, businessId);
    res.status(201).json(client);
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const client = await clientService.updateClient(req.params.id, req.body, businessId);
    res.json(client);
  } catch (error) {
    next(error);
  }
}

export async function remove(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    await clientService.deleteClient(req.params.id, businessId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
