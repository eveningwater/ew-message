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

// @ew-color-picker/utils 是 peer 依赖，ESM/CJS 保持外部引用，交给使用方的包管理器去重
const EXTERNAL_DEPS = ['@ew-color-picker/utils'];
// UMD 产物通过全局变量 Utils 访问该依赖（需先引入其 UMD 脚本）
const GLOBAL_DEPS = {
  '@ew-color-picker/utils': 'Utils',
};

const builds = {
  // 主 UMD 产物保持单文件可用（内联 utils），兼容历史 CDN 用法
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
  // 可选精简版 UMD：不内联 utils，需先引入 @ew-color-picker/utils 的 UMD 脚本
  'ewMessage-umd-external': {
    entry: resolve('src/umd.ts'),
    dest: resolve('dist/ew-message.external.min.js'),
    format: 'umd',
    env: 'production',
    banner,
    external: EXTERNAL_DEPS,
    globals: GLOBAL_DEPS,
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
      globals: opts.globals,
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
