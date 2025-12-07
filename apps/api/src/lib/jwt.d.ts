import jwt from "jsonwebtoken";
export declare function signAccess(payload: object): string;
export declare function signRefresh(payload: object): string;
export declare function verifyAccess(token: string): string | jwt.JwtPayload;
export declare function verifyRefresh(token: string): string | jwt.JwtPayload;
//# sourceMappingURL=jwt.d.ts.map