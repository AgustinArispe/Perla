import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { PartyImportService } from '../../src/worker/imports/parties-import';
import { AuthService } from '../../src/worker/auth/service';
import { PartyPreviewService } from '../../src/worker/imports/parties-previews';
import { ControlService } from '../../src/worker/control/service';

test('importa tercero con dos roles una vez y rechaza reintento modificado', () => {
  const db = openDatabase(':memory:');
  try {
    const service = new PartyImportService(db);
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const input = {
      sourceHash: 'a'.repeat(64),
      previewHash: 'b'.repeat(64),
      sourceName: 'maestros.csv',
      rows: [
        { row: 2, externalId: '001', name: 'Ana Perez', role: 'CUSTOMER' as const },
        { row: 3, externalId: '001', name: 'Ana Perez', role: 'SUPPLIER' as const },
      ],
    };
    expect(service.commit(input, actor)).toEqual({ alreadyApplied: false, applied: 2 });
    expect(service.commit(input, actor)).toEqual({ alreadyApplied: true, applied: 2 });
    expect(db.prepare('SELECT name,is_customer,is_supplier FROM parties').all()).toEqual([
      { name: 'Ana Perez', is_customer: 1, is_supplier: 1 },
    ]);
    expect(() => service.commit({ ...input, previewHash: 'c'.repeat(64) }, actor)).toThrow(
      'otra configuración',
    );
    expect(
      db.prepare("SELECT COUNT(*) n FROM audit_events WHERE operation='parties.import'").get(),
    ).toEqual({ n: 1 });
  } finally {
    db.close();
  }
});

test('una vinculación inválida revierte el lote completo', () => {
  const db = openDatabase(':memory:');
  try {
    const service = new PartyImportService(db);
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    expect(() =>
      service.commit(
        {
          sourceHash: 'd'.repeat(64),
          previewHash: 'e'.repeat(64),
          sourceName: 'maestros.csv',
          rows: [
            { row: 2, externalId: '1', name: 'Ana Perez', role: 'CUSTOMER' },
            {
              row: 3,
              externalId: '2',
              name: 'Juan Perez',
              role: 'SUPPLIER',
              partyId: randomUUID(),
            },
          ],
        },
        actor,
      ),
    ).toThrow('Tercero inválido');
    expect(db.prepare('SELECT COUNT(*) n FROM parties').get()).toEqual({ n: 0 });
    expect(db.prepare('SELECT COUNT(*) n FROM import_batches').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('no vincula dos identificadores distintos al mismo tercero sin conciliación explícita', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const partyId = randomUUID();
    db.prepare(
      "INSERT INTO parties(id,name,search_name,is_customer,is_supplier,created_at_utc,updated_at_utc) VALUES (?,'Ana','ana',1,0,'2026-01-01','2026-01-01')",
    ).run(partyId);
    expect(() =>
      new PartyImportService(db).commit(
        {
          sourceHash: 'f'.repeat(64),
          previewHash: 'e'.repeat(64),
          sourceName: 'maestros.csv',
          rows: [
            { row: 2, externalId: '1', name: 'Ana', role: 'CUSTOMER', partyId },
            { row: 3, externalId: '2', name: 'Ana', role: 'CUSTOMER', partyId },
          ],
        },
        actor,
      ),
    ).toThrow('mismo tercero');
    expect(db.prepare('SELECT COUNT(*) n FROM import_batches').get()).toEqual({ n: 0 });
  } finally {
    db.close();
  }
});

test('confirmación usa vista previa propia y rechaza errores antes de escribir', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const previews = new PartyPreviewService(db);
    const mapping = { externalId: 'id', name: 'nombre', role: 'tipo' };
    const invalid = previews.preview(actor, Buffer.from('id,nombre,tipo\n1,Ana,OTRO'), mapping);
    expect(() => previews.commit(actor, invalid.token, 'clientes.csv', {})).toThrow(
      'Corregí las filas',
    );
    const valid = previews.preview(actor, Buffer.from('id,nombre,tipo\n1,Ana,CLIENTE'), mapping);
    expect(() =>
      previews.commit({ ...actor, id: randomUUID() }, valid.token, 'clientes.csv', {}),
    ).toThrow('venció');
    expect(() => previews.commit(actor, valid.token, 'clientes.csv', {})).toThrow(
      'indicá si querés crear',
    );
    expect(previews.commit(actor, valid.token, 'clientes.csv', { '1': null })).toEqual({
      alreadyApplied: false,
      applied: 1,
    });
    expect(previews.commit(actor, valid.token, 'clientes.csv', { '1': null })).toEqual({
      alreadyApplied: true,
      applied: 1,
    });
  } finally {
    db.close();
  }
});

test('control requiere módulo activo y dueño para importar terceros', () => {
  const db = openDatabase(':memory:');
  try {
    const actor = new AuthService(db).bootstrap({
      name: 'Jefe',
      username: 'jefe',
      password: 'Prueba-Perla-2026!',
    }).user;
    const control = new ControlService(db);
    const request = {
      area: 'operations',
      action: 'partyImportPreview',
      input: {
        contentBase64: Buffer.from('id,nombre,tipo\n1,Ana,CLIENTE').toString('base64'),
        mapping: { externalId: 'id', name: 'nombre', role: 'tipo' },
      },
    };
    expect(() => control.execute(request, actor)).toThrow('no disponible');
    db.prepare(
      "INSERT INTO business_features(feature_key,enabled,updated_at_utc) VALUES ('OPENING_IMPORTS',1,'2026-01-01')",
    ).run();
    expect(() => control.execute(request, { ...actor, role: 'CONSULTANT' })).toThrow(
      'Solo el jefe',
    );
    const result = control.execute(request, actor) as { token: string };
    const commit = {
      area: 'operations',
      action: 'partyImportCommit',
      input: {
        token: result.token,
        sourceName: 'clientes.csv',
        links: { '1': null },
      },
    };
    expect(control.execute(commit, actor)).toEqual({ alreadyApplied: false, applied: 1 });
    expect(control.execute(commit, actor)).toEqual({ alreadyApplied: true, applied: 1 });
  } finally {
    db.close();
  }
});
