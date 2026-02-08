import type { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
import * as workPeriodService from '../services/workPeriod.service.js';
import { getBusinessId } from '../middleware/tenant.middleware.js';

export async function getAll(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const workPeriods = await workPeriodService.getWorkPeriods(businessId);
    res.json(workPeriods);
  } catch (error) {
    next(error);
  }
}

export async function getByDay(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const dayOfWeek = parseInt(req.params.day, 10);
    const workPeriods = await workPeriodService.getWorkPeriodsByDay(businessId, dayOfWeek);
    res.json(workPeriods);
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
    const workPeriod = await workPeriodService.createWorkPeriod(req.body, businessId);
    res.status(201).json(workPeriod);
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
    const { id } = req.params;
    const workPeriod = await workPeriodService.updateWorkPeriod(id, req.body, businessId);
    res.json(workPeriod);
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
    const { id } = req.params;
    await workPeriodService.deleteWorkPeriod(id, businessId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function setDaySchedule(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const dayOfWeek = parseInt(req.params.day, 10);
    const { periods } = req.body;
    const workPeriods = await workPeriodService.setDaySchedule(dayOfWeek, periods, businessId);
    res.json(workPeriods);
  } catch (error) {
    next(error);
  }
}

export async function setWeekSchedule(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const { schedule } = req.body;
    const workPeriods = await workPeriodService.setWeekSchedule(schedule, businessId);
    res.json(workPeriods);
  } catch (error) {
    next(error);
  }
}

export async function initializeDefault(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const workPeriods = await workPeriodService.initializeDefaultSchedule(businessId);
    res.json(workPeriods);
  } catch (error) {
    next(error);
  }
}
