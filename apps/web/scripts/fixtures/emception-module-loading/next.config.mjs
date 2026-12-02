import { resolve } from 'node:path';

const dependencies = process.env.EMCEPTION_MODULE_REPO;
if (!dependencies) throw new Error('The module-loading fixture requires its installed-dependency root.');
const config = {
  devIndicators: false,
  experimental: {
    turbopackAdditionalRoots: { installedDependencies: { path: dependencies } },
  },
  turbopack: {
    root: import.meta.dirname,
    rules: {
      '*.py': {
        loaders: [resolve(import.meta.dirname, 'raw-source-loader.cjs')],
        as: '*.js',
      },
    },
  },
};
export default config;
