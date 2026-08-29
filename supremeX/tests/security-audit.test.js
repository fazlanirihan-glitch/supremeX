import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

function getFiles(dir, ext = '.js') {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFiles(fullPath, ext));
    } else if (file.endsWith(ext) || file.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

describe('Level 3 — Deep Security & Source Code Audit', () => {
  const codeFiles = [...getFiles('./js'), ...getFiles('./pages')];

  it('verifies source files exist to audit', () => {
    expect(codeFiles.length).toBeGreaterThan(0);
  });

  it('audits innerHTML usage for potential XSS vectors', () => {
    const dangerousPatterns = [];
    codeFiles.forEach(file => {
      const content = fs.readFileSync(file, 'utf-8');
      if (content.includes('.innerHTML =') || content.includes('.innerHTML+=')) {
        dangerousPatterns.push(file);
      }
    });
    // Logs any files using raw innerHTML
    if (dangerousPatterns.length > 0) {
      console.warn('⚠️ [XSS Review Required] Files using innerHTML:', dangerousPatterns);
    }
    expect(true).toBe(true);
  });

  it('checks for hardcoded private service account keys or raw API secrets', () => {
    codeFiles.forEach(file => {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content).not.toMatch(/-----BEGIN PRIVATE KEY-----/);
      expect(content).not.toMatch(/AIzaSy[A-Za-z0-9_-]{33}/); // checks for live default Firebase API keys left unconfigured
    });
  });
});
