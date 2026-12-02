///<reference types="svelte" />
;
import { Link, useForm } from '@inertiajs/svelte'
import AuthLayout from '../components/AuthLayout.svelte'
import Field from '../components/Field.svelte';

;type $$ComponentProps =  { status?: string };function $$render() {

  
  
  

  let { status = undefined }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()

  const form = useForm({ email: '' })

  function submit(e: SubmitEvent) {
    e.preventDefault()
    form.post('/forgot-password')
  }
;
async () => {

 { svelteHTML.createElement("svelte:head", {}); { svelteHTML.createElement("title", {});  } }

 { const $$_tuoyaLhtuA0C = __sveltets_2_ensureComponent(AuthLayout); new $$_tuoyaLhtuA0C({ target: __sveltets_2_any(), props: {children:() => { return __sveltets_2_any(0); },}});
   { svelteHTML.createElement("h1", {});   }
   { svelteHTML.createElement("p", { "class":`auth-sub`,});           }

  if(status === 'sent'){
     { svelteHTML.createElement("div", {   "class":`notice notice-success`,"role":`status`,});
                   
     }
  }

   { svelteHTML.createElement("form", {  "onsubmit":submit,"novalidate":true,});
     { const $$_dleiF2C = __sveltets_2_ensureComponent(Field); new $$_dleiF2C({ target: __sveltets_2_any(), props: {     children:() => { return __sveltets_2_any(0); },"id":`email`,"label":`Email`,"error":form.errors.email,}});
       { svelteHTML.createElement("input", {             "id":`email`,"type":`email`,"name":`email`,"autocomplete":`email`,"bind:value":form.email,"onchange":() => form.clearErrors('email'),});/*Ωignore_startΩ*/() => form.email = __sveltets_2_any(null);/*Ωignore_endΩ*/}
     Field}

     { svelteHTML.createElement("button", {       "class":`btn btn-primary btn-block`,"type":`submit`,"disabled":form.processing,});
      form.processing ? 'Sending…' : 'Send reset link';
     }
   }

   { svelteHTML.createElement("p", { "class":`auth-alt`,});
       { const $$_kniL2C = __sveltets_2_ensureComponent(Link); new $$_kniL2C({ target: __sveltets_2_any(), props: { children:() => { return __sveltets_2_any(0); },"href":`/login`,}});   Link}
   }
 AuthLayout}
};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const ForgotPassword__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type ForgotPassword__SvelteComponent_ = ReturnType<typeof ForgotPassword__SvelteComponent_>;
/*Ωignore_endΩ*/export default ForgotPassword__SvelteComponent_;