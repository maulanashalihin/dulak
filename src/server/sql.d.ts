/**
 * Text imports for SQL migration files (`import sql from "*.sql" with
 * { type: "text" }` in migrations.ts). Declared here so every checker
 * in the repo resolves them — Bun 1.5's own checker and tsc 7.1 get
 * them from @types/bun, while svelte-check's TypeScript 6 does not.
 */
declare module "*.sql" {
	const content: string;
	export default content;
}
