/* eslint-disable no-console */
import fs from 'node:fs';
import path from 'node:path';

import fse from 'fs-extra';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';

export interface CompileOptions {
  input: string;
  output: string;
}

const compile = async ({ input, output }: CompileOptions) => {
  console.log('Compiling',
    `${input.split('/').pop()} -> ${output.split('/').pop()}`);

  const { css, map } = await postcss([
    tailwindcss({ optimize: { minify: true } }),
  ]).process(await fs.promises.readFile(input, 'utf-8'), {
    from: input,
    to: output,
    map: { inline: false },
  });

  await fse.outputFile(output, css);

  if (map) {
    await fse.outputFile(output + '.map', map.toString());
  }
};

(async () => {
  await compile({
    input: path.resolve('./lib/index.css'),
    output: path.resolve('./dist/junipero.min.css'),
  });
})();
