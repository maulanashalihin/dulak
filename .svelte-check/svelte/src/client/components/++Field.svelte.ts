///<reference types="svelte" />
;
;type $$ComponentProps =  {
    id: string
    label: string
    error?: unknown
    children: import('svelte').Snippet
  };function $$render() {

  let {
    id,
    label,
    error,
    children,
  }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()
;
async () => {

 { svelteHTML.createElement("div", { "class":`field`,});
   { svelteHTML.createElement("label", { "for":id,});label; }
  ;__sveltets_2_ensureSnippet(children());
  if(error){
     { svelteHTML.createElement("p", {   "class":`field-error`,"role":`alert`,});String(error); }
  }
 }


};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const Field__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type Field__SvelteComponent_ = ReturnType<typeof Field__SvelteComponent_>;
/*Ωignore_endΩ*/export default Field__SvelteComponent_;