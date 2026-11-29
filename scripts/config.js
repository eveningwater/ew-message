const version = require('../package.json');
const path = require('path');
const alias = require('@rollup/plugin-alias');
const replace = require('@rollup/plugin-replace');
const node = require('rollup-plugin-node-resolve');
const ts = require('@rollup/plugin-typescript');
const banner =
  '/*!\n' +
  ` * ewMeassage.js v${version.version}\n` +
  ` * (c) 2023-${new Date().getFullYear()} eveningwater \n` +
  ' * Released under the MIT License.\n' +
  ' */';

const resolve = (p) => path.resolve(__dirname, '../', p);

// UMD 产物需要单文件可用，因此内联 @ew-color-picker/utils；
// ESM/CJS 产物保持外部依赖，由使用方按 package.json 的 dependencies 安装
const EXTERNAL_DEPS = ['@ew-color-picker/utils'];

const builds = {
  'ewMessage-umd-dev': {
    entry: resolve('src/umd.ts'),
    dest: resolve('dist/ew-message.js'),
    format: 'umd',
    env: 'development',
    banner,
  },
  'ewMessage-umd-build': {
    entry: resolve('src/umd.ts'),
    dest: resolve('dist/ew-message.min.js'),
    format: 'umd',
    env: 'production',
    banner,
  },
  'ewMessage-cjs-build': {
    entry: resolve('src/umd.ts'),
    dest: resolve('dist/ew-message.cjs.js'),
    format: 'cjs',
    env: 'production',
    banner,
    external: EXTERNAL_DEPS,
  },
  'ewMessage-esm-dev': {
    entry: resolve('src/index.ts'),
    dest: resolve('dist/ew-message.esm.js'),
    format: 'esm',
    env: 'development',
    banner,
    external: EXTERNAL_DEPS,
  },
  'ewMessage-esm-build': {
    entry: resolve('src/index.ts'),
    dest: resolve('dist/ew-message.esm.min.js'),
    format: 'esm',
    env: 'production',
    banner,
    external: EXTERNAL_DEPS,
  },
};
function genConfig(name) {
  const opts = builds[name];
  const config = {
    input: opts.entry,
    external: opts.external,
    plugins: [
      alias({
        entries: Object.assign({}, opts.alias),
      }),
      ts({
        module: 'ESNext',
        declaration: true,
        declarationMap: false,
        emitDeclarationOnly: false,
        sourceMap: false,
        noEmitOnError: false,
        exclude: ['**/*.test.ts'],
      }),
      node(),
    ].concat(opts.plugins || []),
    output: {
      file: opts.dest,
      format: opts.format,
      banner: opts.banner,
      name: opts.moduleName || 'ewMessage',
      exports: opts.format === 'esm' ? 'named' : 'default',
    },
  };

  // console.log('pluging', config.plugins)

  // built-in vars
  const vars = {
    __DEV__: `process.env.NODE_ENV !== 'production'`,
  };
  // build-specific env
  if (opts.env) {
    vars['process.env.NODE_ENV'] = JSON.stringify(opts.env);
    vars.__DEV__ = opts.env !== 'production';
  }

  vars.preventAssignment = true;
  config.plugins.push(replace(vars));

  Object.defineProperty(config, '_name', {
    enumerable: false,
    value: name,
  });

  return config;
}

exports.getBuild = genConfig;
exports.getAllBuilds = () => Object.keys(builds).map(genConfig);
