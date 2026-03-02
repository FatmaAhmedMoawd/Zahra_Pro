import fs from 'fs';
import path from 'path';

const searchDirs = ['components', 'hooks', 'test', '.'];

const replacements = [
    { regex: /(^|\s|["'`])ml-([\w\[\].-]+)/g, replace: '$1ms-$2' },
    { regex: /(^|\s|["'`])mr-([\w\[\].-]+)/g, replace: '$1me-$2' },
    { regex: /(^|\s|["'`])pl-([\w\[\].-]+)/g, replace: '$1ps-$2' },
    { regex: /(^|\s|["'`])pr-([\w\[\].-]+)/g, replace: '$1pe-$2' },
    { regex: /(^|\s|["'`])left-([\w\[\].-]+)/g, replace: '$1start-$2' },
    { regex: /(^|\s|["'`])right-([\w\[\].-]+)/g, replace: '$1end-$2' },
    { regex: /(^|\s|["'`])text-left(\s|["'`]|$)/g, replace: '$1text-start$2' },
    { regex: /(^|\s|["'`])text-right(\s|["'`]|$)/g, replace: '$1text-end$2' },
    { regex: /(^|\s|["'`])border-l-([\w\[\].-]+)/g, replace: '$1border-s-$2' },
    { regex: /(^|\s|["'`])border-r-([\w\[\].-]+)/g, replace: '$1border-e-$2' },
    { regex: /(^|\s|["'`])rounded-l-([\w\[\].-]+)/g, replace: '$1rounded-s-$2' },
    { regex: /(^|\s|["'`])rounded-r-([\w\[\].-]+)/g, replace: '$1rounded-e-$2' },
    { regex: /(^|\s|["'`])rounded-tl-([\w\[\].-]+)/g, replace: '$1rounded-ts-$2' },
    { regex: /(^|\s|["'`])rounded-tr-([\w\[\].-]+)/g, replace: '$1rounded-te-$2' },
    { regex: /(^|\s|["'`])rounded-bl-([\w\[\].-]+)/g, replace: '$1rounded-bs-$2' },
    { regex: /(^|\s|["'`])rounded-br-([\w\[\].-]+)/g, replace: '$1rounded-be-$2' },
];

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        if (file === 'node_modules' || file === 'dist' || file.startsWith('.')) continue;
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (searchDirs.includes(fullPath) || searchDirs.includes('.')) {
                walkDir(fullPath);
            } else if (dir !== '.') {
                walkDir(fullPath);
            }
        } else if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.html') || file.endsWith('.css')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let originalContent = content;

            for (const rule of replacements) {
                content = content.replace(rule.regex, rule.replace);
            }

            if (content !== originalContent) {
                console.log(`Updated ${fullPath}`);
                fs.writeFileSync(fullPath, content, 'utf8');
            }
        }
    }
}

walkDir('.');
console.log('Done.');
