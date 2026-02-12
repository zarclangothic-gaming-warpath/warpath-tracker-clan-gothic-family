const fs = require('fs');
const path = require('path');

// Read the source files
const appCode = fs.readFileSync(path.join(__dirname, 'App.js'), 'utf8');
const indexCode = fs.readFileSync(path.join(__dirname, 'index.js'), 'utf8');

// Create a basic bundle that will work with the existing React/ReactDOM setup
const bundleCode = `
// Bundle created with updated App.js and index.js
(function(global) {
  'use strict';
  
  ${appCode}
  
  ${indexCode}
})(typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : typeof self !== 'undefined' ? self : this);
`;

// Write to the static directory
const outputPath = path.join(__dirname, 'static/js/main.44085d4b.js');
fs.writeFileSync(outputPath, bundleCode, 'utf8');

console.log('✓ Bundle created at:', outputPath);
