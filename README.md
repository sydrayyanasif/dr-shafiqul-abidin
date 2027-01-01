# Dr. Shafiqul Abidin

[**View portfolio on GitHub Pages**](https://sydrayyanasif.github.io/dr-shafiqul-abidin/) · [ChatGPT Sites](https://dr-shafiqul-abidin.acutebug65536.chatgpt.site)

Associate Professor, Department of Computer Science, Aligarh Muslim University, India.

The portfolio includes a searchable publication archive with DOI links, citation exports, research projects, intellectual property, teaching, supervision and a public academic CV.

## GitHub Pages

The publishing source is the main branch, root directory. The root contains static HTML, local fonts, the supplied portrait, public CV and citation files. Keep the private CV outside this repository.

## Development

Use Node 24, npm and Python 3. From the repository root run

```sh
npm ci
npm run build:public
npm test
npm run preview
```

The source is versioned directly. The preview is available at http://127.0.0.1:4173/. Both build commands always use public/Shafiqul-Abidin-CV.pdf and verify its digest. Do not add private originals. For an approved change, review public text and metadata before changing the digest.

Set SITE_URL=https://sydrayyanasif.github.io/dr-shafiqul-abidin before a release build. Copy the generated public files from dist to the project root, retain .nojekyll and check for obsolete output. CI runs a clean build, tests all page links and checks nested 404 resolution at the project path.

The bibliography is in data/papers.json. Career information and the page templates are in src. Citation styles in styles retain their original license notices. Font and icon licenses are in public/licenses. Contact opens a draft in the visitor’s email app.
