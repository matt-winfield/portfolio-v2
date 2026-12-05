import * as migration_20261201_212516_initial from './20261201_212516_initial';
import * as migration_20261203_200000_portfolio_technologies from './20261203_200000_portfolio_technologies';
import * as migration_20261203_230000_drop_database_move_record from './20261203_230000_drop_database_move_record';
import * as migration_20261203_233000_content_drafts from './20261203_233000_content_drafts';
import * as migration_20261204_082735_autosave_drafts from './20261204_082735_autosave_drafts';
import * as migration_20261204_180921_spanish_localization from './20261204_180921_spanish_localization';

export const migrations = [
  {
    up: migration_20261201_212516_initial.up,
    down: migration_20261201_212516_initial.down,
    name: '20261201_212516_initial',
  },
  {
    up: migration_20261203_200000_portfolio_technologies.up,
    down: migration_20261203_200000_portfolio_technologies.down,
    name: '20261203_200000_portfolio_technologies',
  },
  {
    up: migration_20261203_230000_drop_database_move_record.up,
    down: migration_20261203_230000_drop_database_move_record.down,
    name: '20261203_230000_drop_database_move_record',
  },
  {
    up: migration_20261203_233000_content_drafts.up,
    down: migration_20261203_233000_content_drafts.down,
    name: '20261203_233000_content_drafts',
  },
  {
    up: migration_20261204_082735_autosave_drafts.up,
    down: migration_20261204_082735_autosave_drafts.down,
    name: '20261204_082735_autosave_drafts',
  },
  {
    up: migration_20261204_180921_spanish_localization.up,
    down: migration_20261204_180921_spanish_localization.down,
    name: '20261204_180921_spanish_localization',
  },
];
