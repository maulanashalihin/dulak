///<reference types="svelte" />
;
import { Link, useForm } from '@inertiajs/svelte'
import AuthLayout from '../components/AuthLayout.svelte'
import Field from '../components/Field.svelte';

;type $$ComponentProps =  { email: string; token: string };function $$render() {

  
  
  

  let { email, token }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()

  const form = useForm({
    email: email,
    token: token,
    password: '',
    passwordConfirmation: '',
  })

  function submit(e: SubmitEvent) {
    e.preventDefault()
    form.post('/reset-password')
  }
;
async () => {

 { svelteHTML.createElement("svelte:head", {}); { svelteHTML.createElement("title", {});  } }

 { const $$_tuoyaLhtuA0C = __sveltets_2_ensureComponent(AuthLayout); new $$_tuoyaLhtuA0C({ target: __sveltets_2_any(), props: {children:() => { return __sveltets_2_any(0); },}});
   { svelteHTML.createElement("h1", {});    }
   { svelteHTML.createElement("p", { "class":`auth-sub`,});      { svelteHTML.createElement("strong", {});email; }  }

   { svelteHTML.createElement("form", {  "onsubmit":submit,"novalidate":true,});
     { const $$_dleiF2C = __sveltets_2_ensureComponent(Field); new $$_dleiF2C({ target: __sveltets_2_any(), props: {     children:() => { return __sveltets_2_any(0); },"id":`password`,"label":`New password`,"error":form.errors.password,}});
       { svelteHTML.createElement("input", {             "id":`password`,"type":`password`,"name":`password`,"autocomplete":`new-password`,"bind:value":form.password,"onchange":() => form.clearErrors('password'),});/*Ωignore_startΩ*/() => form.password = __sveltets_2_any(null);/*Ωignore_endΩ*/}
       { svelteHTML.createElement("p", { "class":`field-hint`,});    }
     Field}

     { const $$_dleiF2C = __sveltets_2_ensureComponent(Field); new $$_dleiF2C({ target: __sveltets_2_any(), props: {       children:() => { return __sveltets_2_any(0); },"id":`passwordConfirmation`,"label":`Confirm password`,"error":form.errors.passwordConfirmation,}});
       { svelteHTML.createElement("input", {             "id":`passwordConfirmation`,"type":`password`,"name":`passwordConfirmation`,"autocomplete":`new-password`,"bind:value":form.passwordConfirmation,"onchange":() => form.clearErrors('passwordConfirmation'),});/*Ωignore_startΩ*/() => form.passwordConfirmation = __sveltets_2_any(null);/*Ωignore_endΩ*/}
     Field}

    if(form.errors.token){
       { svelteHTML.createElement("p", {   "class":`field-error`,"role":`alert`,});form.errors.token; }
    }

     { svelteHTML.createElement("button", {       "class":`btn btn-primary btn-block`,"type":`submit`,"disabled":form.processing,});
      form.processing ? 'Saving…' : 'Save new password';
     }
   }

   { svelteHTML.createElement("p", { "class":`auth-alt`,});
     { const $$_kniL2C = __sveltets_2_ensureComponent(Link); new $$_kniL2C({ target: __sveltets_2_any(), props: { children:() => { return __sveltets_2_any(0); },"href":`/login`,}});   Link}
   }
 AuthLayout}
};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const ResetPassword__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type ResetPassword__SvelteComponent_ = ReturnType<typeof ResetPassword__SvelteComponent_>;
/*Ωignore_endΩ*/export default ResetPassword__SvelteComponent_;