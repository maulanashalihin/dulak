///<reference types="svelte" />
;
import { Link } from '@inertiajs/svelte'
import Brand from '../components/Brand.svelte'
import { session } from '../session';
function $$render() {
/*Ωignore_startΩ*/;let $session = __sveltets_2_store_get(session);/*Ωignore_endΩ*/
  
  
  

  const { user, loading } = $derived($session)
;
async () => {

 { svelteHTML.createElement("svelte:head", {}); { svelteHTML.createElement("title", {});  } }

 { svelteHTML.createElement("main", { "class":`home`,});
   { svelteHTML.createElement("div", { "class":`home-container`,});
     { const $$_dnarB2C = __sveltets_2_ensureComponent(Brand); new $$_dnarB2C({ target: __sveltets_2_any(), props: {    "href":`/`,"class":`home-brand`,}});}
     { svelteHTML.createElement("h1", {});  }
     { svelteHTML.createElement("p", { "class":`home-sub`,});
                  
     }

     { svelteHTML.createElement("div", { "class":`home-actions`,});
      if(loading){
        
      } else if (user){
         { const $$_kniL3C = __sveltets_2_ensureComponent(Link); new $$_kniL3C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":`/dashboard`,"class":`btn btn-primary`,}});
            
         Link}
      }else{
         { const $$_kniL3C = __sveltets_2_ensureComponent(Link); new $$_kniL3C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":`/login`,"class":`btn btn-primary`,}});
           
         Link}
         { const $$_kniL3C = __sveltets_2_ensureComponent(Link); new $$_kniL3C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":`/register`,"class":`btn btn-ghost`,}});
           
         Link}
      }
     }
   }
 }


};
return { props: {} as Record<string, never>, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const Home__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type Home__SvelteComponent_ = ReturnType<typeof Home__SvelteComponent_>;
/*Ωignore_endΩ*/export default Home__SvelteComponent_;