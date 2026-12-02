///<reference types="svelte" />
;
import { Link } from '@inertiajs/svelte';

;type $$ComponentProps =  { href: string; class?: string };function $$render() {

  

  let { href, class: className = '' }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()
;
async () => {

 { const $$_kniL0C = __sveltets_2_ensureComponent(Link); new $$_kniL0C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":href,"class":`brand${className ? ` ${className}` : ''}`,}});
   { svelteHTML.createElement("svg", {             "class":`brand-mark`,"viewBox":`0 0 32 32`,"width":`28`,"height":`28`,"fill":`none`,"aria-hidden":`true`,});
     { svelteHTML.createElement("rect", {        "width":`32`,"height":`32`,"rx":`8`,"fill":`currentColor`,});}
     { svelteHTML.createElement("path", {    "d":`M17.8 5.6 8.4 18h5.2l-1.2 8.4 9.2-12h-5.2z`,"fill":`white`,});}
   }
   { svelteHTML.createElement("span", {});  }
 Link}


};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const Brand__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type Brand__SvelteComponent_ = ReturnType<typeof Brand__SvelteComponent_>;
/*Ωignore_endΩ*/export default Brand__SvelteComponent_;