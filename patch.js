const fs = require('fs');

// 1. Add auth routes to both manifests
const manifestPath = '.next/app-path-routes-manifest.json';
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
manifest['/api/auth/login/route'] = '/api/auth/login';
manifest['/api/auth/logout/route'] = '/api/auth/logout';
fs.writeFileSync(manifestPath, JSON.stringify(manifest));

const serverManifestPath = '.next/server/app-paths-manifest.json';
const serverManifest = JSON.parse(fs.readFileSync(serverManifestPath, 'utf8'));
serverManifest['/api/auth/login/route'] = 'app/api/auth/login/route.js';
serverManifest['/api/auth/logout/route'] = 'app/api/auth/logout/route.js';
fs.writeFileSync(serverManifestPath, JSON.stringify(serverManifest));
console.log('✅ Both manifests updated with auth routes');

// 2. Patch all chunks
const files = [
  '.next/server/chunks/7179.js',
  '.next/static/chunks/8259-8d69bff303073c25.js',
  '.next/server/app/page.js',
  '.next/static/chunks/app/page-2ee9571dd7cf194d.js'
];

files.forEach(f => {
  if (!fs.existsSync(f)) { console.log('MISSING: ' + f); return; }
  let c = fs.readFileSync(f, 'utf8');
  c = c.split('https://api.scrapegenius.com/api/v22/').join('/api/auth/');
  c = c.split('https://accounts.google.com/gsi/client').join('');
  c = c.split('814721069109-v5vk5ahio8guutc53ha8vsjkh36raa7d.apps.googleusercontent.com').join('');
  c = c.split('support@designcollection.in').join('admin@tzmichasolutions.com');
  fs.writeFileSync(f, c);
  const sg = c.includes('scrapegenius');
  const gsi = c.includes('gsi/client');
  console.log(f.split('/').pop() + ': SG=' + (sg ? 'STILL' : 'GONE') + ' GSI=' + (gsi ? 'STILL' : 'GONE'));
});

console.log('\n✅ All patches applied!');
console.log('Now restart server: npm start');
