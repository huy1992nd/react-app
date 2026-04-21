export interface JwtPayload {
  sub: string;
  email: string;
  roles: string[];
  permissions: string[];
  /** Chỉ access token mới có; dùng để không nhận refresh token làm Bearer */
  typ: 'access';
}
