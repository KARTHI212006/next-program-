const fs = require('fs');
let s = fs.readFileSync('index.html', 'utf8');
s = s.replace(/\\`/g, '`');
s = s.replace(/\\\$\{/g, '${');
fs.writeFileSync('index.html', s);
console.log('Fixed file');
