import { Request, Response } from 'express';
export declare function handleWhatsAppWebhookVerification(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function handleIncomingWhatsAppMessage(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function configureBusinessWhatsApp(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function getBusinessWhatsAppConfig(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function getConversations(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function getConversationHistory(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function resetConversation(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=whatsapp.controller.d.ts.map