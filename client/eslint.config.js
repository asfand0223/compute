// eslint.config.js
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
	globalIgnores(["build/", ".react-router/", "node_modules/"]),
	js.configs.recommended,
	tseslint.configs.recommended,
	{
		files: ["**/*.{ts,tsx}"],
		plugins: { react, "react-hooks": reactHooks },
		languageOptions: { globals: globals.browser },
		settings: { react: { version: "detect" } },
		rules: {
			...reactHooks.configs.recommended.rules,
			"react/react-in-jsx-scope": "off",
		},
	},
]);
