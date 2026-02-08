import { Request, Response, NextFunction } from 'express';
declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                email: string;
                role: string;
                businessId?: string;
                isOwner: boolean;
            };
        }
    }
}
export declare function requireFeature(featureKey: string): (req: Request, res: Response, next: NextFunction) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=feature-flag.middleware.d.ts.map