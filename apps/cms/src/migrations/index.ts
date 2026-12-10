import * as migration_20261210_190202_init from './20261210_190202_init';

export const migrations = [
  {
    up: migration_20261210_190202_init.up,
    down: migration_20261210_190202_init.down,
    name: '20261210_190202_init'
  },
];
