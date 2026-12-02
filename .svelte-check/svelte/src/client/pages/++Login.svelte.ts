///<reference types="svelte" />
;
import { Link, useForm } from '@inertiajs/svelte'
import AuthLayout from '../components/AuthLayout.svelte'
import Field from '../components/Field.svelte';

;type $$ComponentProps =  { googleEnabled?: boolean; notice?: string | null };function $$render() {

  
  
  

  let { googleEnabled = false, notice = null }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()

  const form = useForm({ email: '', password: '' })

  function submit(e: SubmitEvent) {
    e.preventDefault()
    form.post('/login')
  }
;
async () => {

 { svelteHTML.createElement("svelte:head", {}); { svelteHTML.createElement("title", {});  } }

 { const $$_tuoyaLhtuA0C = __sveltets_2_ensureComponent(AuthLayout); new $$_tuoyaLhtuA0C({ target: __sveltets_2_any(), props: {children:() => { return __sveltets_2_any(0); },}});
   { svelteHTML.createElement("h1", {});  }
   { svelteHTML.createElement("p", { "class":`auth-sub`,});       }

  if(notice){
     { svelteHTML.createElement("div", {   "class":`notice notice-success`,"role":`status`,});notice; }
  }

  if(googleEnabled){
     { svelteHTML.createElement("a", {   "class":`btn btn-block btn-google`,"href":`/auth/google`,});
         
     }
     { svelteHTML.createElement("div", { "class":`divider`,});  }
  }

   { svelteHTML.createElement("form", {  "onsubmit":submit,"novalidate":true,});
     { const $$_dleiF2C = __sveltets_2_ensureComponent(Field); new $$_dleiF2C({ target: __sveltets_2_any(), props: {     children:() => { return __sveltets_2_any(0); },"id":`email`,"label":`Email`,"error":form.errors.email,}});
       { svelteHTML.createElement("input", {             "id":`email`,"type":`email`,"name":`email`,"autocomplete":`email`,"bind:value":form.email,"onchange":() => form.clearErrors('email'),});/*Ωignore_startΩ*/() => form.email = __sveltets_2_any(null);/*Ωignore_endΩ*/}
     Field}

     { const $$_dleiF2C = __sveltets_2_ensureComponent(Field); new $$_dleiF2C({ target: __sveltets_2_any(), props: {     children:() => { return __sveltets_2_any(0); },"id":`password`,"label":`Password`,"error":form.errors.password,}});
       { svelteHTML.createElement("input", {             "id":`password`,"type":`password`,"name":`password`,"autocomplete":`current-password`,"bind:value":form.password,"onchange":() => form.clearErrors('password'),});/*Ωignore_startΩ*/() => form.password = __sveltets_2_any(null);/*Ωignore_endΩ*/}
     Field}

     { svelteHTML.createElement("div", { "class":`form-row`,});
       { const $$_kniL3C = __sveltets_2_ensureComponent(Link); new $$_kniL3C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":`/forgot-password`,"class":`link-small`,}});
          
       Link}
     }

     { svelteHTML.createElement("button", {       "class":`btn btn-primary btn-block`,"type":`submit`,"disabled":form.processing,});
      form.processing ? 'Signing in…' : 'Sign in';
     }
   }

   { svelteHTML.createElement("p", { "class":`auth-alt`,});
        { const $$_kniL2C = __sveltets_2_ensureComponent(Link); new $$_kniL2C({ target: __sveltets_2_any(), props: { children:() => { return __sveltets_2_any(0); },"href":`/register`,}});  Link}
   }
 AuthLayout}
};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const Login__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type Login__SvelteComponent_ = ReturnType<typeof Login__SvelteComponent_>;
/*Ωignore_endΩ*/export default Login__SvelteComponent_;