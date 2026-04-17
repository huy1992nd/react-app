/** User gắn vào request sau khi JWT được xác thực */
export interface JwtUser {
  userId: string;
  email: string;
  roles: string[];
  permissions: string[];
}
