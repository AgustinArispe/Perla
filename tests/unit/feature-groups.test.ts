import { expect, test } from 'vitest';
import { FeatureKeySchema } from '../../src/shared/features';
import { featureGroups } from '../../src/renderer/features/settings/feature-groups';

test('todas las funciones aparecen una sola vez en agregados', () => {
  const keys = featureGroups.flatMap((group) => group.keys);
  expect(new Set(keys).size).toBe(keys.length);
  expect([...keys].sort()).toEqual([...FeatureKeySchema.options].sort());
});
