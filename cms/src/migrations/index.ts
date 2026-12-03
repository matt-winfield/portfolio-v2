import * as migration_20261201_212516_initial from './20261201_212516_initial';
import * as migration_20261203_200000_portfolio_technologies from './20261203_200000_portfolio_technologies';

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
];
