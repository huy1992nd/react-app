import { ConfigService } from '@nestjs/config';
import { isAbsolute, join } from 'node:path';

export function resolveMedassistSqlitePath(config: ConfigService): string {
  const raw =
    config.get<string>('MEDASSIST_SQLITE_PATH')?.trim() ||
    join('medassist', 'medassist.db');
  return isAbsolute(raw) ? raw : join(process.cwd(), raw);
}
