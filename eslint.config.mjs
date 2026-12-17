import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [...nextVitals, ...nextTypescript];

eslintConfig.push({
	ignores: [".next/**", ".wrangler/**", "cloudflare-env.d.ts"],
});

// Design-system guard: brand colours live in globals.css tokens only.
// Canvas/effects code may use literal colours for particles.
eslintConfig.push({
	files: ["src/**/*.tsx"],
	ignores: ["src/components/effects/**"],
	rules: {
		"no-restricted-syntax": [
			"error",
			{
				selector: "Literal[value=/#(d96c82|c5a880|e8a5b2|e58aa0)/i]",
				message:
					"品牌色不要硬编码十六进制，请用令牌类（text-rose / bg-gold / text-rose-soft 等），见 docs/design-system.md",
			},
		],
	},
});

export default eslintConfig;
