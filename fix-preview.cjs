const fs = require('fs');
const path = require('path');

const filePath = './src/components/shorts/fake-text-story/PhonePreview.tsx';

console.log('Reading file:', filePath);
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

console.log('Total lines:', lines.length);
console.log('Line 735:', lines[734]);
console.log('Line 908:', lines[907]);

// Keep lines 0-733 (indices 0-733) and lines 908+ (indices 907+)
const newLines = lines.slice(0, 734).concat(lines.slice(907));

console.log('New total lines:', newLines.length);
console.log('New line 735:', newLines[734]);

fs.writeFileSync(filePath, newLines.join('\n'), 'utf8');
console.log('✓ File fixed!');
