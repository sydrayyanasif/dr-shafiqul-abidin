# Dr. Shafiqul Abidin

[**View portfolio on GitHub Pages**](https://sydrayyanasif.github.io/dr-shafiqul-abidin/) · [ChatGPT Sites](https://dr-shafiqul-abidin.acutebug65536.chatgpt.site)

Associate Professor, Department of Computer Science, Aligarh Muslim University, India.

The portfolio includes a searchable publication archive with DOI links, citation exports, research projects, intellectual property, teaching, supervision and a public academic CV.

## GitHub Pages

The publishing source is the main branch, root directory. The GitHub Pages link above becomes available after the first successful deployment. The root contains static HTML, local fonts, the supplied portrait, public CV and citation files. Keep the private CV outside this repository.

## Development

Use Node 24, npm and Python 3. From the repository root run

```sh
npm ci
npm run build:public
npm test
npm run preview
```

Extract Source.zip to work with the TypeScript project. The preview is available at http://127.0.0.1:4173/. To update the published copy, set SITE_URL to the GitHub Pages URL, rebuild, copy the contents of dist into the repository root, retain .nojekyll and commit the update. Check that only the public PDF appears in the repository before pushing.

The bibliography is in data/papers.json. Career information and the page templates are in src. Citation styles in styles retain their original license notices. Font and icon licenses are in public/licenses. Contact opens a draft in the visitor’s email app.
