///<reference types="svelte" />
;
import Brand from './Brand.svelte';

;type $$ComponentProps =  { children: import('svelte').Snippet };function $$render() {

  

  let { children }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()
;
async () => {

 { svelteHTML.createElement("main", { "class":`auth`,});
   { svelteHTML.createElement("div", { "class":`auth-card`,});
     { svelteHTML.createElement("div", { "class":`auth-brand`,});
       { const $$_dnarB3C = __sveltets_2_ensureComponent(Brand); new $$_dnarB3C({ target: __sveltets_2_any(), props: {  "href":`/`,}});}
     }
    ;__sveltets_2_ensureSnippet(children());
   }
 }


};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const AuthLayout__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type AuthLayout__SvelteComponent_ = ReturnType<typeof AuthLayout__SvelteComponent_>;
/*Ωignore_endΩ*/export default AuthLayout__SvelteComponent_;