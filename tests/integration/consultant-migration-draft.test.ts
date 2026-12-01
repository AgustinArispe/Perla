import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';

test('borrador de rol de consulta conserva usuarios y referencias sin elevar privilegios', () => {
  const db = openDatabase(':memory:');
  try {
    const user = new AuthService(db).bootstrap({
      name: 'Dueña',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    db.pragma('foreign_keys=OFF');
    db.transaction(() =>
      db.exec(readFileSync('src/worker/db/migrations/048_consultant_role.sql', 'utf8')),
    ).immediate();
    db.pragma('legacy_alter_table=OFF');
    db.pragma('foreign_keys=ON');
    expect(db.pragma('foreign_key_check')).toEqual([]);
    expect(db.prepare('SELECT COUNT(*) n FROM auth_sessions WHERE user_id=?').get(user.id)).toEqual(
      { n: 1 },
    );
    expect(db.prepare('SELECT role,system_admin FROM users WHERE id=?').get(user.id)).toEqual({
      role: 'OWNER',
      system_admin: 0,
    });
    db.prepare(
      `INSERT INTO users(id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc) VALUES ('consultant','consulta','Contador','CONSULTANT',1,'hash',1,'2026','2026')`,
    ).run();
    expect(() =>
      db.prepare("UPDATE users SET system_admin=1 WHERE id='consultant'").run(),
    ).toThrow();
  } finally {
    db.close();
  }
});

test('perfil consulta sólo accede a lectura y revocarlo invalida la sesión', () => {
  const db = openDatabase(':memory:');
  try {
    const auth = new AuthService(db);
    const owner = auth.bootstrap({ name: 'Dueña', username: 'jefe', password: 'Prueba-Perla-2026!' });
    db.pragma('foreign_keys=OFF');
    db.transaction(() => db.exec(readFileSync('src/worker/db/migrations/048_consultant_role.sql', 'utf8'))).immediate();
    db.pragma('legacy_alter_table=OFF');
    db.pragma('foreign_keys=ON');
    const consultant = auth.saveUser(owner.sessionToken, { name: 'Contadora', username: 'contador', role: 'CONSULTANT', active: true, password: 'Prueba-Perla-2026!' });
    const session = auth.login({ username: 'contador', password: 'Prueba-Perla-2026!' });
    expect(auth.authorize(session.sessionToken, 'dashboard.monthly').id).toBe(consultant.id);
    expect(() => auth.authorize(session.sessionToken, 'expenses.post')).toThrow();
    expect(() => auth.authorize(session.sessionToken, 'backup.create')).toThrow();
    auth.saveUser(owner.sessionToken, { id: consultant.id, expectedRevision: consultant.revision, name: consultant.name, username: consultant.username, role: 'CONSULTANT', active: false });
    expect(() => auth.authorize(session.sessionToken, 'dashboard.monthly')).toThrow();
  } finally { db.close(); }
});
