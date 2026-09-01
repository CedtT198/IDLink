import 'dotenv/config'; 
import { defineConfig } from 'orval';

export default defineConfig({
  iam: {
    input: process.env.NEST_URL+'/api-docs-json',
    output: {
      mode: 'tags-split', // un fichier par tag (roles, users, auth...)
      target: './src/api/generated',
      schemas: './src/api/generated/models',
      client: 'react-query',
      httpClient: 'axios',
      override: {
        mutator: {
          path: './src/api/axios-instance.ts',
          name: 'customInstance',
        },
      },
    },
  },
});