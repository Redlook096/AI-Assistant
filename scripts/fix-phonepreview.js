const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../src/components/shorts/fake-text-story/PhonePreview.tsx');
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

console.log(`Total lines: ${lines.length}`);
console.log(`Line 735: ${lines[734]}`);
console.log(`Line 900: ${lines[899]}`);
console.log(`Line 908: ${lines[907]}`);

// Find the malformed block
// Line 735 (index 734) starts with "            const handleHtmlExport"
// We need to find where it ends and what comes after

// The pattern is: line 734 ends with }`}
// Line 735-907 is garbage
// Line 908 should be "    >"

if (lines[734] && lines[734].trim().startsWith('}`}')) {
    console.log('Found end of className prop');

    // Check if line 735 has the malformed code
    if (lines[735] && lines[735].includes('const handleHtmlExport')) {
        console.log('Found malformed handleHtmlExport at line 736 (index 735)');

        // Find where this block ends - look for the next "return ("
        let endIndex = 735;
        for (let i = 736; i < lines.length; i++) {
            if (lines[i].trim() === 'return (' || lines[i].trim().startsWith('return (')) {
                endIndex = i - 1; // The line before "return ("
                break;
            }
        }

        console.log(`Malformed block ends at line ${endIndex + 1} (index ${endIndex})`);
        console.log(`Line ${endIndex + 1}: ${lines[endIndex]}`);

        // Delete from 735 to endIndex (inclusive)
        const deleteCount = endIndex - 735 + 1;
        console.log(`Deleting ${deleteCount} lines from index 735`);

        lines.splice(735, deleteCount);

        // Now line 735 should be "    >" or similar
        console.log(`New line 736: ${lines[735]}`);

        // Check if we need to add the closing ">"
        if (!lines[735] || !lines[735].includes('>')) {
            lines.splice(735, 0, '    >');
            console.log('Added closing >');
        }

        fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
        console.log('✓ Fixed PhonePreview.tsx');
    } else {
        console.log('Malformed code not found at expected location');
    }
} else {
    console.log('Unexpected file structure');
    console.log('Line 735:', lines[734]);
}
