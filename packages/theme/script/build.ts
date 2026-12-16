/* eslint-disable no-console */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import fse from 'fs-extra';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';

export interface CompileOptions {
  input: string;
  output: string;
  css?: string;
}

const compile = async ({ input, output, css: source }: CompileOptions) => {
  console.log('Compiling',
    `${input.split('/').pop()} -> ${output.split('/').pop()}`);

  const { css, map } = await postcss([
    tailwindcss({ optimize: { minify: true } }),
  ]).process(source ?? await fs.promises.readFile(input, 'utf-8'), {
    from: input,
    to: output,
    map: { inline: false },
  });

  await fse.outputFile(output, css);

  if (map) {
    await fse.outputFile(output + '.map', map.toString());
  }
};

const resolveModule = (file: string) => [
  file,
  `${file}.ts`,
  `${file}.tsx`,
  path.join(file, 'index.ts'),
  path.join(file, 'index.tsx'),
].find(f => fs.existsSync(f) && fs.statSync(f).isFile());

const getSources = (file: string, sources = new Set<string>()) => {
  if (sources.has(file)) {
    return sources;
  }

  sources.add(file);

  const code = fs.readFileSync(file, 'utf-8');

  for (const [, specifier] of code.matchAll(/from '(\.{1,2}\/[^']+)'/g)) {
    const dependency = resolveModule(
      path.resolve(path.dirname(file), specifier)
    );

    if (dependency) {
      getSources(dependency, sources);
    }
  }

  return sources;
};

(async () => {
  const input = path.resolve('./lib/index.css');
  const reactTheme = fileURLToPath(
    import.meta.resolve('@junipero/react/theme.css')
  );
  const reactLib = path.resolve(path.dirname(reactTheme), '../lib');
  const header = [
    '@layer theme, base, components, utilities;',
    '@import "tailwindcss/theme.css" layer(theme);',
    '@import "tailwindcss/utilities.css" layer(utilities) source(none);',
  ].join('\n');

  const getTheme = async ({ base }: { base: boolean }) => {
    const root = postcss.parse(await fs.promises.readFile(reactTheme, 'utf-8'));

    root.walkAtRules('source', rule => {
      rule.remove();
    });

    if (!base) {
      root.walkAtRules('layer', rule => {
        if (rule.params === 'base') {
          rule.remove();
        }
      });
    }

    return root.toString();
  };

  await compile({
    input,
    output: path.resolve('./dist/junipero.min.css'),
  });

  await compile({
    input,
    output: path.resolve('./dist/css/base.min.css'),
    css: [
      header,
      await getTheme({ base: true }),
      await fs.promises.readFile(path.resolve('./lib/reset.css'), 'utf-8'),
    ].join('\n'),
  });

  const theme = await getTheme({ base: false });
  const components = fs
    .readdirSync(reactLib, { withFileTypes: true })
    .filter(f => f.isDirectory())
    .map(f => f.name);

  for (const component of components) {
    const sources = new Set<string>();

    fs
      .readdirSync(path.join(reactLib, component))
      .filter(f => /\.tsx?$/.test(f) && !/\.(test|stories)\./.test(f))
      .forEach(f => getSources(path.join(reactLib, component, f), sources));

    await compile({
      input,
      output: path.resolve(`./dist/css/${component}.min.css`),
      css: [
        header,
        theme,
        ...Array.from(sources).map(f => `@source "${f}";`),
      ].join('\n'),
    });
  }
})();
