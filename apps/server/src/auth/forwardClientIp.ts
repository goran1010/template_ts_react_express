import type { Request, Response, NextFunction } from "express";

const CLIENT_IP_HEADER = "x-client-ip";

// better-auth reads the client IP (for its rate limits and the sessions'
// ipAddress) from a request header. This hands it the address Express
// resolved through TRUST_PROXY, replacing anything a client sent under the
// same name, so both agree on who is asking.
function forwardClientIp(req: Request, _res: Response, next: NextFunction) {
  if (req.ip) {
    req.headers[CLIENT_IP_HEADER] = req.ip;
  } else {
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- the header name is a constant
    delete req.headers[CLIENT_IP_HEADER];
  }
  next();
}

export { CLIENT_IP_HEADER, forwardClientIp };
