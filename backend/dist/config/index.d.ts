export declare const config: {
    port: number;
    nodeEnv: string;
    jwtSecret: string;
    jwtExpiresIn: string;
    frontendUrl: string;
    ownerAllowedIps: string[];
    business: {
        name: string;
        workingHours: {
            start: string;
            end: string;
        };
        lunchBreak: {
            start: string;
            end: string;
        };
        slotDuration: number;
        bufferTime: number;
        workingDays: number[];
    };
};
//# sourceMappingURL=index.d.ts.map