const fs = require('fs');
const path = require('path');
const sass = require('sass');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

// 三个主题各自编译，产物名与历史版本保持一致
const targets = [
  { entry: 'index.scss', output: 'ew-message.min.css' },
  { entry: 'index-first.scss', output: 'ew-message-tf.min.css' },
  { entry: 'index-second.scss', output: 'ew-message-ts.min.css' },
];

if (!fs.existsSync(dist)) {
  fs.mkdirSync(dist);
}

targets.forEach(({ entry, output }) => {
  const result = sass.compile(path.join(root, 'src/styles', entry), {
    style: 'compressed',
    loadPaths: [path.join(root, 'src/styles')],
  });
  fs.writeFileSync(path.join(dist, output), result.css);
  console.log(`dist/${output} ${(result.css.length / 1024).toFixed(2)}kb`);
});
