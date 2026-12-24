import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = defineConfig([
    ...nextVitals,
    {
        // The shadcn registry installs Bklit source. Preserve its render-time
        // animation bookkeeping until those patterns change upstream.
        files: ['src/components/charts/**/*.{ts,tsx}'],
        rules: {
            'react-hooks/refs': 'off',
            'react-hooks/purity': 'off',
        },
    },
    // Override default ignores of eslint-config-next.
    globalIgnores([
        // Default ignores of eslint-config-next:
        '.next/**',
        '.content-collections/**',
        'out/**',
        'build/**',
        'next-env.d.ts',
    ]),
])

export default eslintConfig
