///<reference types="svelte" />
;
import { Link } from '@inertiajs/svelte'
import Layout from '../components/Layout.svelte';
function $$render() {

  
  
;
async () => {

 { svelteHTML.createElement("svelte:head", {}); { svelteHTML.createElement("title", {});  } }

 { const $$_tuoyaL0C = __sveltets_2_ensureComponent(Layout); new $$_tuoyaL0C({ target: __sveltets_2_any(), props: {children:() => { return __sveltets_2_any(0); },}});
   { svelteHTML.createElement("h1", {});     }
   { svelteHTML.createElement("p", { "class":`page-sub`,});         }
   { svelteHTML.createElement("p", {});
     { const $$_kniL2C = __sveltets_2_ensureComponent(Link); new $$_kniL2C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":`/dashboard`,"class":`btn btn-primary`,}});   Link}
   }
 Layout}
};
return { props: {} as Record<string, never>, exports: {}, bindings: "", slots: {}, events: {} }}
const NotFound__SvelteComponent_ = __sveltets_2_isomorphic_component(__sveltets_2_with_any_event($$render()));
/*Ωignore_startΩ*/type NotFound__SvelteComponent_ = InstanceType<typeof NotFound__SvelteComponent_>;
/*Ωignore_endΩ*/export default NotFound__SvelteComponent_;