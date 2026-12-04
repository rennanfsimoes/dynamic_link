import { composePlugins, withNx } from '@nx/webpack';
import * as path from 'path';

// Nx plugins for webpack.
module.exports = composePlugins(withNx(), (config) => {
  if (!config.output) {
    config.output = {};
  }

  config.output.devtoolModuleFilenameTemplate = (info) => {
    const rel = path.relative(process.cwd(), info.absoluteResourcePath);
    return `webpack:///./${rel}`;
  };

  config.devtool = 'source-map';

  return config;
});

// import { NxAppWebpackPlugin } from '@nx/webpack/app-plugin';
// import { join } from 'path';

// module.exports = {
//   output: {
//     path: join(__dirname, '../../dist/apps/functions'),
//   },
//   // devServer: {
//   //   port: 4200,
//   // },
//   plugins: [
//     new NxAppWebpackPlugin({
//       main: './src/index.ts',
//       tsConfig: './tsconfig.dev.json',
//       // index: './src/index.html',
//       // styles: ['./src/styles.css'],
//       outputHashing: process.env['NODE_ENV'] === 'production' ? 'all' : 'none',
//       optimization: process.env['NODE_ENV'] === 'production',
//     }),
//   ],
// };
