import jwt from 'jsonwebtoken';

interface JwtPayload {
  userId: string;
  role: string;
  tokenVersion: number;
}

export const generateToken = ({
  userId,
  role,
  tokenVersion,
}: JwtPayload): string => {
  return jwt.sign({ userId, role, tokenVersion }, process.env.JWT_SECRET!, {
    expiresIn: '7d',
  });
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
};

