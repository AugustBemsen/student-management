import type { Config } from "jest";

const config: Config = {
  testEnvironment: "node",
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.json" }],
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^uuid$": "<rootDir>/src/__mocks__/uuid.ts",
    "^iron-session/next$": "<rootDir>/src/__mocks__/iron-session-next.ts",
    "^iron-session$": "<rootDir>/src/__mocks__/iron-session.ts",
  },
  setupFiles: ["<rootDir>/src/__tests__/setup.ts"],
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/.next/", "<rootDir>/src/__tests__/setup.ts"],
};

export default config;
