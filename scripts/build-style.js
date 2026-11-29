const fs = require('fs');
const path = require('path');
const sass = require('sass');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const result = sass.compile(path.join(root, 'src/styles/index.scss'), {
  style: 'compressed',
  loadPaths: [path.join(root, 'src/styles')],
});

if (!fs.existsSync(dist)) {
  fs.mkdirSync(dist);
}

// ew-message-ts / ew-message-tf 是历史产物名，保持与新样式同步，避免残留旧的全局 keyframes
const files = [
  'ew-message.min.css',
  'ew-message-ts.min.css',
  'ew-message-tf.min.css',
];
files.forEach((file) => {
  fs.writeFileSync(path.join(dist, file), result.css);
});

console.log(
  `${files.map((file) => `dist/${file}`).join(', ')} ${(result.css.length / 1024).toFixed(2)}kb`
);
