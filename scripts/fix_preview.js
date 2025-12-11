const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../src/components/shorts/fake-text-story/PhonePreview.tsx');
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

// We want to delete from line 735 to 907 (1-based).
// In 0-based array: index 734 to 906.
// Line 735 (index 734) is "            const handleHtmlExport= async () => {"
// Line 907 (index 906) is "            }"

if (lines[734].trim().startsWith("const handleHtmlExport")) {
    console.log("Found duplicate block start.");

    // We remove elements from index 734 up to 906.
    // Count = 906 - 734 + 1 = 173 lines.
    // Wait, let's verify end.
    // Line 908 (index 907) is "    >"

    // Splicing
    lines.splice(734, 173);

    // Now lines[734] is what was lines[908] ("    >").
    // We also need to fix the JSX tag closing if needed. 
    // Line 733 (index 733) is the end of className.
    // Line 734 (now) is ">". 
    // This forms: className={...} \n >. This is valid JSX.

    // BUT we need to check if we need to clean up indentation or anything.
    // Seems fine.

    fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
    console.log("Fixed PhonePreview.tsx");
} else {
    console.error("Could not find expected content at line 735");
    console.log("Line 735 content:", lines[734]);
}
