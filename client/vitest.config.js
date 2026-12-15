import {
    defineConfig,
    mergeConfig
} from "vitest/config";

import viteConfig from "./vite.config.js";


export default mergeConfig(

    viteConfig,

    defineConfig({

        test: {

            environment: "jsdom",

            globals: false,

            setupFiles: [
                "./tests/setup.js"
            ],

            include: [
                "tests/**/*.test.js",
                "tests/**/*.test.jsx"
            ],

            clearMocks: true,

            restoreMocks: true,

            // Worker configuration

            pool: "forks",

            maxWorkers: 1,

            fileParallelism: false,

            isolate: true,

            // Timeout configuration

            testTimeout: 15000,

            hookTimeout: 15000

        }

    })

);