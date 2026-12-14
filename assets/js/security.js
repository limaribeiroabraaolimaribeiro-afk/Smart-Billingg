/* Passkeys nativas Supabase (experimental); nunca armazenar biometria ou credenciais localmente. */
const SB_SECURITY = (() => {
  function auth(){return SB_SUPABASE.client?.auth;}
  function available(){return !!(window.isSecureContext && window.PublicKeyCredential && navigator.credentials && typeof auth()?.signInWithPasskey==='function');}
  function validPassword(value){return typeof value==='string'&&Array.from(value).length>=15;}
  function message(error){
    if(error?.code==='passkey_disabled')return 'Chaves de acesso ainda não foram habilitadas neste projeto. Entre com sua senha.';
    if(error?.name==='NotAllowedError'||error?.code==='ERROR_CEREMONY_ABORTED')return 'Verificação cancelada ou indisponível. Tente novamente ou use sua senha.';
    if(error?.code==='webauthn_credential_exists')return 'Esta chave já está cadastrada.';
    return 'Não foi possível concluir a verificação. Tente novamente ou use sua senha.';
  }
  async function verified(){const a=auth();if(!a)throw Error('Autenticação indisponível');const r=await a.getUser();if(r.error||!r.data?.user)throw Error('Sessão inválida');return r.data.user;}
  async function signIn(){if(!available())throw Error('Passkey indisponível');const r=await auth().signInWithPasskey();if(r.error)throw r.error;if(!r.data?.session)throw Error('Sessão ausente');await verified();return r.data;}
  async function register(){await verified();if(!available())throw Error('Passkey indisponível');const r=await auth().registerPasskey();if(r.error)throw r.error;return r.data;}
  async function list(){await verified();const r=await auth().passkey.list();if(r.error)throw r.error;return r.data||[];}
  async function remove(id){await verified();const r=await auth().passkey.delete({passkeyId:id});if(r.error)throw r.error;}
  return {available,validPassword,message,verified,signIn,register,list,remove};
})();