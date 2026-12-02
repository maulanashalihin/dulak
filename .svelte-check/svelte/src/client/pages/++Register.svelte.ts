///<reference types="svelte" />
;
import { Link, useForm } from '@inertiajs/svelte'
import AuthLayout from '../components/AuthLayout.svelte'
import Field from '../components/Field.svelte';

;type $$ComponentProps =  { googleEnabled?: boolean };function $$render() {

  
  
  

  let { googleEnabled = false }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()

  const form = useForm({ name: '', email: '', password: '' })

  function submit(e: SubmitEvent) {
    e.preventDefault()
    form.post('/register')
  }
;
async () => {

 { svelteHTML.createElement("svelte:head", {}); { svelteHTML.createElement("title", {});  } }

 { const $$_tuoyaLhtuA0C = __sveltets_2_ensureComponent(AuthLayout); new $$_tuoyaLhtuA0C({ target: __sveltets_2_any(), props: {children:() => { return __sveltets_2_any(0); },}});
   { svelteHTML.createElement("h1", {});   }
   { svelteHTML.createElement("p", { "class":`auth-sub`,});       }

  if(googleEnabled){
     { svelteHTML.createElement("a", {   "class":`btn btn-block btn-google`,"href":`/auth/google`,});
        
     }
     { svelteHTML.createElement("div", { "class":`divider`,});  }
  }

   { svelteHTML.createElement("form", {  "onsubmit":submit,"novalidate":true,});
     { const $$_dleiF2C = __sveltets_2_ensureComponent(Field); new $$_dleiF2C({ target: __sveltets_2_any(), props: {     children:() => { return __sveltets_2_any(0); },"id":`name`,"label":`Name`,"error":form.errors.name,}});
       { svelteHTML.createElement("input", {             "id":`name`,"type":`text`,"name":`name`,"autocomplete":`name`,"bind:value":form.name,"onchange":() => form.clearErrors('name'),});/*Ωignore_startΩ*/() => form.name = __sveltets_2_any(null);/*Ωignore_endΩ*/}
     Field}

     { const $$_dleiF2C = __sveltets_2_ensureComponent(Field); new $$_dleiF2C({ target: __sveltets_2_any(), props: {     children:() => { return __sveltets_2_any(0); },"id":`email`,"label":`Email`,"error":form.errors.email,}});
       { svelteHTML.createElement("input", {             "id":`email`,"type":`email`,"name":`email`,"autocomplete":`email`,"bind:value":form.email,"onchange":() => form.clearErrors('email'),});/*Ωignore_startΩ*/() => form.email = __sveltets_2_any(null);/*Ωignore_endΩ*/}
     Field}

     { const $$_dleiF2C = __sveltets_2_ensureComponent(Field); new $$_dleiF2C({ target: __sveltets_2_any(), props: {     children:() => { return __sveltets_2_any(0); },"id":`password`,"label":`Password`,"error":form.errors.password,}});
       { svelteHTML.createElement("input", {             "id":`password`,"type":`password`,"name":`password`,"autocomplete":`new-password`,"bind:value":form.password,"onchange":() => form.clearErrors('password'),});/*Ωignore_startΩ*/() => form.password = __sveltets_2_any(null);/*Ωignore_endΩ*/}
       { svelteHTML.createElement("p", { "class":`field-hint`,});    }
     Field}

     { svelteHTML.createElement("button", {       "class":`btn btn-primary btn-block`,"type":`submit`,"disabled":form.processing,});
      form.processing ? 'Creating account…' : 'Create account';
     }
   }

   { svelteHTML.createElement("p", { "class":`auth-alt`,});
         { const $$_kniL2C = __sveltets_2_ensureComponent(Link); new $$_kniL2C({ target: __sveltets_2_any(), props: { children:() => { return __sveltets_2_any(0); },"href":`/login`,}});  Link}
   }
 AuthLayout}
};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const Register__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type Register__SvelteComponent_ = ReturnType<typeof Register__SvelteComponent_>;
/*Ωignore_endΩ*/export default Register__SvelteComponent_;