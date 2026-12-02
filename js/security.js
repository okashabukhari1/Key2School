'use strict';

(() => {
  const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (match) => replacements[match]);
  const csvCell = (value) => {
    const text = String(value ?? '');
    const safe = /^[\uFEFF\s]*[=+\-@]/u.test(text) || /^[\t\r\n]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const https = (value) => {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch {
      return '';
    }
  };
  const pdfError = (file) => {
    if (!file || !file.size) return 'Choose the supplied sample PDF.';
    if (!/\.pdf$/i.test(file.name) || file.type !== 'application/pdf') return 'Choose a PDF file.';
    if (file.size > 5 * 1024 * 1024) return 'The PDF must be 5 MB or smaller.';
    return '';
  };
  window.K2Safe = Object.freeze({ escape, csvCell, https, pdfError });
})();
